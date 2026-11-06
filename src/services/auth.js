import { api } from './api'

const TOKEN_KEY = 'gss:admin:token'
const USER_KEY = 'gss:admin:user'

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function isAuthenticated() {
  return Boolean(getToken())
}

export function clearSession() {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
  } catch {
    // Storage unavailable.
  }
}

export async function login({ email, password }) {
  const { data } = await api.post('/admin/login', { email, password })

  try {
    window.localStorage.setItem(TOKEN_KEY, data.token)
    window.localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  } catch {
    // Storage unavailable: the session only lives in memory for this page.
  }

  return data
}

export function logout() {
  clearSession()
}
