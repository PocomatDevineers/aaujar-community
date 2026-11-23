const CACHE_SAVED_AT_KEY = "aaujar-cache-saved-at"

export function getCacheSavedAt(): string | null {
  try {
    return localStorage.getItem(CACHE_SAVED_AT_KEY)
  } catch {
    return null
  }
}

export function markCacheSaved(): string {
  const savedAt = new Date().toISOString()
  try {
    localStorage.setItem(CACHE_SAVED_AT_KEY, savedAt)
  } catch {}
  return savedAt
}
