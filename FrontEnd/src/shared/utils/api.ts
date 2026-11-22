const configuredApiBase = import.meta.env.VITE_API_BASE?.trim()
export const API_BASE = (configuredApiBase || "http://localhost:3001").replace(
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
  user?: { id: string; name: string; email: string; role: string }
}

const TOKEN_KEY = "aaujar-admin-token"

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || ""
}

export function setToken(token: string) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem("aaujar-admin-auth", token ? "authenticated" : "")
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem("aaujar-admin-auth")
}

function handleUnauthorized(path: string, status: number) {
  if (status === 401 && path.startsWith("/admin/")) {
    clearToken()
    if (!window.location.pathname.startsWith("/admin/login")) {
      window.location.assign("/admin/login")
    }
  }
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = getToken()
  const headers = new Headers(init.headers)
  headers.set("Content-Type", "application/json")
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers })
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

export async function uploadImage(file: File): Promise<string> {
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
  })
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
