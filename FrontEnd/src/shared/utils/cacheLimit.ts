const DEFAULT_MAX_BYTES = 30 * 1024
const encoder = new TextEncoder()

export function setCachedList<T>(
  key: string,
  items: T[],
  maxBytes: number = DEFAULT_MAX_BYTES,
): T[] {
  const kept = [...items]

  while (true) {
    const serialized = JSON.stringify(kept)
    if (encoder.encode(serialized).length > maxBytes) {
      if (kept.length === 0) {
        try {
          localStorage.removeItem(key)
        } catch {}
        return []
      }
      kept.pop()
      continue
    }

    try {
      localStorage.setItem(key, serialized)
      return kept
    } catch {
      if (kept.length === 0) return []
      kept.pop()
    }
  }
}
