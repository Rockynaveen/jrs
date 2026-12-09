
import axios, { type AxiosRequestConfig } from 'axios'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://api.jrsinternationalschooluppal.com'

const DEFAULT_TIMEOUT_MS = 12000
const DEFAULT_FRESH_TTL_MS = 2 * 60 * 1000 // 2 minutes fresh
const DEFAULT_STALE_TTL_MS = 10 * 60 * 1000 // 10 minutes stale-while-revalidate
const CACHE_PREFIX = 'jrs_api_v1:'

interface CacheEntry<T = unknown> {
  data: T
  timestamp: number
}

const memoryCache = new Map<string, CacheEntry>()
const inflightRequests = new Map<string, Promise<unknown>>()

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: DEFAULT_TIMEOUT_MS,
})

// Retry GET requests once on transient gateway errors (502/503/504), not on timeout
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config as (AxiosRequestConfig & { __isRetry?: boolean }) | undefined

    if (!config || config.__isRetry || config.signal?.aborted) {
      return Promise.reject(error)
    }

    const isGatewayError =
      error.response && [502, 503, 504].includes(error.response.status)

    if (isGatewayError && config.method?.toLowerCase() === 'get') {
      config.__isRetry = true
      return apiClient(config)
    }

    return Promise.reject(error)
  }
)

function buildCacheKey(url: string, params?: Record<string, unknown>): string {
  if (!params) return `${CACHE_PREFIX}${url}`
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
  if (entries.length === 0) return `${CACHE_PREFIX}${url}`
  const query = entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')
  return `${CACHE_PREFIX}${url}?${query}`
}

function readCacheEntry<T>(key: string): CacheEntry<T> | null {
  const mem = memoryCache.get(key) as CacheEntry<T> | undefined
  if (mem) return mem

  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (parsed && typeof parsed.timestamp === 'number' && 'data' in parsed) {
      memoryCache.set(key, parsed)
      return parsed
    }
  } catch {
    // Ignore storage read/parse errors
  }
  return null
}

function writeCacheEntry<T>(key: string, data: T): void {
  if (data === undefined || data === null) return
  if (typeof data === 'object' && 'success' in (data as Record<string, unknown>) && (data as Record<string, unknown>).success === false) {
    return
  }

  const entry: CacheEntry<T> = { data, timestamp: Date.now() }
  memoryCache.set(key, entry)

  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export interface CachedGetOptions {
  params?: Record<string, unknown>
  ttlMs?: number
  staleMs?: number
  skipCache?: boolean
}

/**
 * Deduplicated GET helper with in-memory + sessionStorage SWR caching.
 * Prevents duplicate concurrent requests and speeds up page refreshes.
 */
export async function cachedGet<T = any>(
  url: string,
  options: CachedGetOptions = {}
): Promise<T> {
  const {
    params,
    ttlMs = DEFAULT_FRESH_TTL_MS,
    staleMs = DEFAULT_STALE_TTL_MS,
    skipCache = false,
  } = options

  const key = buildCacheKey(url, params)

  if (!skipCache && typeof window !== 'undefined') {
    const cached = readCacheEntry<T>(key)
    if (cached) {
      const age = Date.now() - cached.timestamp
      if (age < ttlMs) {
        return cached.data
      }
      if (age < staleMs) {
        // Serve stale immediately and refresh silently in the background
        if (!inflightRequests.has(key)) {
          const bgPromise = apiClient
            .get<T>(url, params ? { params } : undefined)
            .then((res) => {
              writeCacheEntry(key, res.data)
              return res.data
            })
            .catch(() => cached.data)
            .finally(() => {
              inflightRequests.delete(key)
            })
          inflightRequests.set(key, bgPromise)
        }
        return cached.data
      }
    }
  }

  const existingInflight = inflightRequests.get(key) as Promise<T> | undefined
  if (existingInflight) {
    return existingInflight
  }

  const requestPromise = apiClient
    .get<T>(url, params ? { params } : undefined)
    .then((res) => {
      if (!skipCache) {
        writeCacheEntry(key, res.data)
      }
      return res.data
    })
    .finally(() => {
      inflightRequests.delete(key)
    })

  inflightRequests.set(key, requestPromise)
  return requestPromise
}

export default apiClient
