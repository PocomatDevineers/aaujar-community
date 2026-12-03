export function externalUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ""
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

// Add a width-limited, auto-formatted transform to Cloudinary upload URLs so
// logos and thumbnails are not delivered at full resolution.
export function optimizedImageUrl(value: string, width: number) {
  if (!value) return value
  if (!/res\.cloudinary\.com\/.+\/image\/upload\//.test(value)) return value
  if (/\/image\/upload\/[^/]*\b(?:w_|h_|c_)/.test(value)) return value
  return value.replace(
    "/image/upload/",
    `/image/upload/w_${width},c_fit,q_auto,f_auto/`,
  )
}

export function clearQueryParam(name: string) {
  const url = new URL(window.location.href)
  if (!url.searchParams.has(name)) return
  url.searchParams.delete(name)
  window.history.replaceState(window.history.state, "", url)
}
