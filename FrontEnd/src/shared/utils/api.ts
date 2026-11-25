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
  token?: string
  temporaryPassword?: string
  user?: AdminSessionUser
}

const TOKEN_KEY = "aaujar-admin-token"
const USER_KEY = "aaujar-admin-user"

export type AdminSessionUser = {
  id: string
  name: string
  email: string
  role: "Admin" | "Staff"
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || ""
}

export function setToken(token: string) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem("aaujar-admin-auth", token ? "authenticated" : "")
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

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem("aaujar-admin-auth")
  setSessionUser(null)
}

function handleUnauthorized(path: string, status: number) {
  if (status === 401 && path.startsWith("/admin/")) {
    clearToken()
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
    refreshPromise = fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async response => {
        if (!response.ok) return false
        const payload = (await response.json()) as ApiResponse
        if (!payload.status || !payload.token) return false
        setToken(payload.token)
        if (payload.user) setSessionUser(payload.user)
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
  const token = getToken()
  const headers = new Headers(init.headers)

  headers.set("Content-Type", "application/json")
  if (token) headers.set("Authorization", `Bearer ${token}`)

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

  if (!response.ok || !payload.status) {
    handleUnauthorized(path, response.status)
    throw new Error(payload.message || "The request could not be completed.")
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
  const token = getToken()
  const headers = new Headers()
  if (token) headers.set("Authorization", `Bearer ${token}`)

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
    throw new Error(payload.message || "The image could not be uploaded.")
  }
  return payload.data.url
}

export async function logoutSession() {
  try {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    })
  } catch {}
  clearToken()
}
