
import axios from 'axios'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://api.jrsinternationalschooluppal.com'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 90000, // 90 seconds
})

// Retry GET requests once on timeout or server errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config

    if (!config || config.__isRetry) {
      return Promise.reject(error)
    }

    const isTimeout =
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      error.message?.toLowerCase().includes('timeout')

    const isServerError =
      error.response && [502, 503, 504].includes(error.response.status)

    if (
      (isTimeout || isServerError) &&
      config.method?.toLowerCase() === 'get'
    ) {
      config.__isRetry = true
      return apiClient(config)
    }

    return Promise.reject(error)
  }
)

export default apiClient
