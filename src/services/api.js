import axios from 'axios'

/**
 * Base API client.
 *
 * In development, requests go through the Vite proxy (`/api` →
 * https://127.0.0.1:8000), which avoids CORS and the self-signed certificate.
 * In production, set VITE_API_URL to the backend origin.
 */
const origin = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export const api = axios.create({
  baseURL: `${origin}/api`,
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  try {
    const token = window.localStorage.getItem('gss:admin:token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Storage unavailable.
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = String(error.config?.url ?? '').includes('/admin/login')

    if (error.response?.status === 401 && !isLogin) {
      try {
        window.localStorage.removeItem('gss:admin:token')
        window.localStorage.removeItem('gss:admin:user')
      } catch {
        // Storage unavailable.
      }

      if (window.location.pathname.startsWith('/admin')) {
        window.location.assign('/admin/login')
      }
    }

    return Promise.reject(error)
  }
)

export default api
