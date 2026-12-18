import { useState } from "react"
import { Link } from "react-router"
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  type AnalyticsConsent,
} from "@/shared/utils/cookieConsent"

export default function CookieConsent() {
  const [consent, setConsent] = useState<AnalyticsConsent | null>(() =>
    getAnalyticsConsent(),
  )

  if (consent) return null

  const choose = (value: AnalyticsConsent) => {
    setAnalyticsConsent(value)
    setConsent(value)
  }

  return (
    <aside className="cookie-consent" aria-label="Cookie consent">
      <div>
        <p className="section-label">COOKIE NOTICE</p>
        <p>
          We use essential cookies for secure admin access and local preferences.
          Optional analytics only run if you choose to allow them.
        </p>
      </div>
      <div className="cookie-consent-actions">
        <button type="button" onClick={() => choose("rejected")}>
          ESSENTIAL ONLY
        </button>
        <button type="button" onClick={() => choose("accepted")}>
          ACCEPT ALL
        </button>
      </div>
      <Link to="/privacy">PRIVACY POLICY ↗</Link>
    </aside>
  )
}
