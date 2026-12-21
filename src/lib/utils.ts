export { cn } from '../utils/cn'

const DEFAULT_BACKEND_URL = 'https://api.jrsinternationalschooluppal.com'

export function resolveBackendImageUrl(
  imagePath?: string | null,
  baseUrl: string = DEFAULT_BACKEND_URL,
  fallback: string = '/images/campus-building.jpg'
): string {
  if (!imagePath || typeof imagePath !== 'string') return fallback
  const trimmed = imagePath.trim()
  if (!trimmed) return fallback
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const cleanBase = (process.env.NEXT_PUBLIC_API_BASE_URL || baseUrl).replace(/\/+$/, '')
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${cleanBase}${cleanPath}`
}

export function slugifyText(value?: string | null): string {
  if (!value || typeof value !== 'string') return ''
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function parseStringList(value?: string[] | string | null): string[] {
  if (!value) return []
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return []
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean)
      }
    } catch {
      return trimmed
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    }
  }
  return []
}

export function getFacilitySlug(title?: string | null): string {
  const lower = (title || '').toLowerCase()
  if (lower.includes('classroom')) return 'smart-classrooms'
  if (lower.includes('science') || lower.includes('computer') || lower.includes('lab')) {
    return 'science-computer-labs'
  }
  if (lower.includes('cogno')) return 'cognospace'
  if (lower.includes('library')) return 'library'
  if (lower.includes('sport') || lower.includes('athletic') || lower.includes('playground')) {
    return 'sports-facilities'
  }
  if (lower.includes('transport') || lower.includes('bus')) return 'transport'
  return slugifyText(title) || 'detail'
}

const KNOWN_FACILITY_SLUGS = new Set([
  'smart-classrooms',
  'science-computer-labs',
  'cognospace',
  'library',
  'sports-facilities',
  'transport',
])

export function getFacilityHref(facility: { id: number; title?: string | null }): string {
  const slug = getFacilitySlug(facility.title)
  const routeSlug = KNOWN_FACILITY_SLUGS.has(slug) ? slug : 'detail'
  return `/facilities/${routeSlug}/?id=${facility.id}`
}

export function resolveAdmissionBrochureUrl(
  brochure?: {
    is_active?: boolean
    brochure_link?: string | null
    pdf_path?: string | null
  } | null,
  baseUrl: string = DEFAULT_BACKEND_URL
): string {
  if (!brochure || !brochure.is_active) return ''
  const rawUrl = brochure.pdf_path?.trim() || brochure.brochure_link?.trim() || ''
  if (!rawUrl) return ''
  const resolved = resolveBackendImageUrl(rawUrl, baseUrl, '')
  if (!resolved) return ''
  try {
    new URL(resolved)
    return resolved
  } catch {
    return ''
  }
}

export function openExternalPdf(url: string): void {
  const openedWindow = window.open(url, '_blank', 'noopener,noreferrer')
  if (!openedWindow) {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export interface VideoSourceFields {
  video_url?: string | null
  video_full_url?: string | null
  is_external_video?: boolean
  youtube_embed_url?: string | null
}

export function resolveVideoPlaybackSource(
  item?: VideoSourceFields | null,
  baseUrl: string = DEFAULT_BACKEND_URL
): { isEmbed: boolean; src: string } | null {
  if (!item) return null

  const explicitEmbed = item.youtube_embed_url?.trim()
  if (explicitEmbed) {
    const separator = explicitEmbed.includes('?') ? '&' : '?'
    return { isEmbed: true, src: `${explicitEmbed}${separator}autoplay=1` }
  }

  const raw = item.video_full_url?.trim() || item.video_url?.trim() || ''
  if (!raw) return null

  const ytMatch = raw.match(
    /(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  if (ytMatch?.[1]) {
    return {
      isEmbed: true,
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    }
  }

  const resolved = resolveBackendImageUrl(raw, baseUrl, '')
  if (!resolved) return null
  return { isEmbed: Boolean(item.is_external_video), src: resolved }
}
