export type AnalyticsConsent = "accepted" | "rejected"

const CONSENT_KEY = "aaujar-cookie-consent"
const CONSENT_EVENT = "aaujar-consent-change"

export function getAnalyticsConsent(): AnalyticsConsent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === "accepted" || value === "rejected" ? value : null
  } catch {
    return null
  }
}

export function setAnalyticsConsent(consent: AnalyticsConsent) {
  try {
    localStorage.setItem(CONSENT_KEY, consent)
  } catch {
    return
  }
  window.dispatchEvent(
    new CustomEvent<AnalyticsConsent>(CONSENT_EVENT, { detail: consent }),
  )
}

export function onAnalyticsConsentChange(
  listener: (consent: AnalyticsConsent) => void,
) {
  const handler = (event: Event) => {
    listener((event as CustomEvent<AnalyticsConsent>).detail)
  }
  window.addEventListener(CONSENT_EVENT, handler)
  return () => window.removeEventListener(CONSENT_EVENT, handler)
}
