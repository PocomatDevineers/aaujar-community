const configuredApiBase = import.meta.env.VITE_API_BASE?.trim()
export const API_BASE = (configuredApiBase || "http://localhost:3000").replace(
  /\/+$/,
  "",
)

export type ApiResponse<T = unknown> = {
  status: boolean
  data: T
  message?: string
  result?: string
  temporaryPassword?: string
  user?: AdminSessionUser
  csrfToken?: string
}

const SESSION_KEY = "aaujar-admin-auth"
const USER_KEY = "aaujar-admin-user"
const CSRF_COOKIE = "aaujar_csrf_token"
const CSRF_KEY = "aaujar-admin-csrf"
export const SESSION_CHANGE_EVENT = "aaujar-session-change"

export type AdminSessionUser = {
  id: string
  name: string
  email: string
  role: "Admin" | "Staff"
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export function isAuthError(error: unknown) {
  return (
    error instanceof ApiError && (error.status === 401 || error.status === 403)
  )
}

function readCsrfToken() {
  const prefix = `${CSRF_COOKIE}=`
  const entry = document.cookie
    .split(";")
    .map(value => value.trim())
    .find(value => value.startsWith(prefix))
  const cookieToken = entry ? decodeURIComponent(entry.slice(prefix.length)) : ""
  return cookieToken || sessionStorage.getItem(CSRF_KEY) || ""
}

function storeCsrfToken(token?: string | null) {
  if (token) sessionStorage.setItem(CSRF_KEY, token)
  else sessionStorage.removeItem(CSRF_KEY)
}

function addCsrfHeader(headers: Headers) {
  const token = readCsrfToken()
  if (token) headers.set("X-CSRF-Token", token)
}

export function hasSession() {
  return localStorage.getItem(SESSION_KEY) === "authenticated"
}

export function markSession(notify = true) {
  localStorage.setItem(SESSION_KEY, "authenticated")
  if (notify) window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

export function setSessionUser(user?: AdminSessionUser | null) {
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user))
  else sessionStorage.removeItem(USER_KEY)
}

export function getSessionUser(): AdminSessionUser | null {
  try {
    const value = sessionStorage.getItem(USER_KEY)
    return value ? (JSON.parse(value) as AdminSessionUser) : null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  setSessionUser(null)
  storeCsrfToken(null)
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

function handleUnauthorized(path: string, status: number) {
  if (
    status === 401 &&
    (path.startsWith("/admin/") || path === "/api/auth/me")
  ) {
    clearSession()
    if (!window.location.pathname.startsWith("/admin-login")) {
      window.location.assign("/admin-login")
    }
  }
}

let refreshPromise: Promise<boolean> | null = null

function shouldRefresh(path: string) {
  return path.startsWith("/admin/") || path === "/api/auth/me"
}

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    const headers = new Headers()
    addCsrfHeader(headers)

    refreshPromise = fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers,
      credentials: "include",
    })
      .then(async response => {
        if (!response.ok) return false
        const payload = (await response.json()) as ApiResponse
        if (!payload.status) return false
        markSession(false)
        if (payload.user) setSessionUser(payload.user)
        if (payload.csrfToken) storeCsrfToken(payload.csrfToken)
        return true
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers)
  headers.set("Content-Type", "application/json")
  addCsrfHeader(headers)

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  })

  if (response.status === 401 && retry && shouldRefresh(path)) {
    const refreshed = await refreshSession()
    if (refreshed) return api<T>(path, init, false)
  }

  const payload = (await response.json()) as ApiResponse<T>
  if (payload.csrfToken) storeCsrfToken(payload.csrfToken)

  if (!response.ok || !payload.status) {
    handleUnauthorized(path, response.status)
    throw new ApiError(
      payload.message || "The request could not be completed.",
      response.status,
    )
  }

  return payload
}

export const apiGet = <T = unknown>(path: string) => api<T>(path)
export const apiPost = <T = unknown>(path: string, body: unknown) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) })
export const apiPatch = <T = unknown>(path: string, body: unknown) =>
  api<T>(path, { method: "PATCH", body: JSON.stringify(body) })
export const apiDelete = <T = unknown>(path: string) =>
  api<T>(path, { method: "DELETE" })

export async function uploadImage(file: File, retry = true): Promise<string> {
  const path = "/admin/uploads/image"
  const headers = new Headers()
  addCsrfHeader(headers)

  const body = new FormData()
  body.append("file", file)

  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body,
    credentials: "include",
  })

  if (response.status === 401 && retry && (await refreshSession())) {
    return uploadImage(file, false)
  }

  const payload = (await response.json()) as ApiResponse<{
    url: string
    publicId: string
  }>
  if (!response.ok || !payload.status) {
    handleUnauthorized(path, response.status)
    throw new ApiError(
      payload.message || "The image could not be uploaded.",
      response.status,
    )
  }
  return payload.data.url
}

export async function logoutSession() {
  const headers = new Headers()
  addCsrfHeader(headers)

  try {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      headers,
      credentials: "include",
    })
  } catch {}
  clearSession()
}
