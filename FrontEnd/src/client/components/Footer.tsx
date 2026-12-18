import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import aaujarLogo from "@/assets/aaujar-logo.png"
import aaujarFooterLogo from "@/assets/aaujar-logo-small.jpg"
import { subscribeEmail } from "@/shared/data/subscribers"
import { useSiteData } from "@/shared/context/SiteDataContext"
import FormStatusModal from "@/shared/components/FormStatusModal"
import HoneypotField from "@/shared/components/HoneypotField"
import InlineStatus from "@/shared/components/InlineStatus"
import SmartImage from "@/shared/components/SmartImage"
import { useAsyncAction } from "@/shared/hooks/useAsyncAction"
import {
  clearQueryParam,
  externalUrl,
  optimizedImageUrl,
} from "@/shared/utils/url"

const LINKS = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "Courses", path: "/courses" },
  { label: "Student Work", path: "/student-work" },
  { label: "Shop", path: "/shop" },
  { label: "Gallery", path: "/gallery" },
  { label: "Journal", path: "/journal" },
  { label: "Contact", path: "/contact" },
  { label: "Admission", path: "/admission" },
  { label: "Privacy Policy", path: "/privacy" },
  { label: "Terms & Conditions", path: "/terms" },
]

export default function Footer() {
  const { settings: business } = useSiteData()
  const footerLogo =
    business.logo === aaujarLogo ? aaujarFooterLogo : business.logo
  const socialLinks = [
    { label: "INSTAGRAM", url: externalUrl(business.instagramUrl) },
    { label: "FACEBOOK", url: externalUrl(business.facebookUrl) },
    { label: "TIKTOK", url: externalUrl(business.tiktokUrl) },
  ]
  const navigate = useNavigate()
  const [subscriberEmail, setSubscriberEmail] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [subscriptionResult, setSubscriptionResult] = useState<{
    status: "success" | "error"
    title: string
    message: string
  } | null>(null)
  const [inlineStatus, setInlineStatus] = useState<{
    status: "success" | "error"
    message: string
  } | null>(null)

  useEffect(() => {
    const subscription = new URLSearchParams(window.location.search).get(
      "subscription",
    )
    if (!subscription) return

    if (subscription === "confirmed") {
      setSubscriptionResult({
        status: "success",
        title: "Subscription confirmed.",
        message: "Thank you — you are now on the AAUJAR updates list.",
      })
      setInlineStatus({
        status: "success",
        message: "Your subscription is confirmed.",
      })
    } else if (subscription === "unsubscribed") {
      setSubscriptionResult({
        status: "success",
        title: "You have been unsubscribed.",
        message: "You will no longer receive AAUJAR updates at this address.",
      })
      setInlineStatus({
        status: "success",
        message: "You have been unsubscribed.",
      })
    } else {
      setSubscriptionResult({
        status: "error",
        title: "This link is no longer valid.",
        message: "Request a new confirmation email from the subscription box.",
      })
      setInlineStatus({
        status: "error",
        message: "This link has expired or was already used.",
      })
    }
  }, [])

  const go = (p: string) => {
    navigate(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const subscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInlineStatus(null)
    if (honeypot.trim()) {
      setSubscriberEmail("")
      setHoneypot("")
      setInlineStatus({
        status: "success",
        message: "Check your inbox to confirm your subscription.",
      })
      setSubscriptionResult({
        status: "success",
        title: "Check your inbox.",
        message:
          "We sent a confirmation link to your email address. Click it to finish subscribing.",
      })
      return
    }
    try {
      const email = subscriberEmail.trim().toLowerCase()
      const { result } = await subscribeEmail(email)
      if (result === "already_subscribed") {
        setInlineStatus({
          status: "error",
          message: "This email is already subscribed.",
        })
        setSubscriptionResult({
          status: "error",
          title: "You are already subscribed.",
          message: `${email} is already on the AAUJAR updates list. Use the unsubscribe link in your confirmation email to leave.`,
        })
        return
      }
      setSubscriberEmail("")
      setInlineStatus({
        status: "success",
        message: "Confirmation email sent.",
      })
      setSubscriptionResult({
        status: "success",
        title: "Check your inbox.",
        message: `We sent a confirmation link to ${email}. Click it to finish subscribing.`,
      })
    } catch {
      setInlineStatus({
        status: "error",
        message: "Confirmation email could not be sent. Please try again.",
      })
      setSubscriptionResult({
        status: "error",
        title: "We could not send the confirmation email.",
        message: "Please check the email address and try again.",
      })
    }
  }
  const { busy, run } = useAsyncAction(subscribe)
  return (
    <footer
      className="site-footer"
      style={{
        background: "var(--off-black)",
        padding: "80px clamp(20px,5vw,40px) 40px",
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto" }}>
        <section className="footer-subscribe">
          <div>
            <p className="section-label">THE AAUJAR LETTER</p>
            <h2>New work, studio stories and academy updates.</h2>
          </div>
          <form onSubmit={run} aria-busy={busy}>
            <HoneypotField value={honeypot} onChange={setHoneypot} />
            <label htmlFor="footer-subscriber-email">EMAIL ADDRESS</label>
            <div>
              <input
                id="footer-subscriber-email"
                required
                type="email"
                autoComplete="email"
                maxLength={254}
                inputMode="email"
                value={subscriberEmail}
                disabled={busy}
                aria-busy={busy}
                onChange={(event) => {
                  setInlineStatus(null)
                  setSubscriberEmail(event.target.value)
                }}
                placeholder="you@example.com"
              />
              <button type="submit" disabled={busy}>
                {busy ? "SUBSCRIBING…" : "SUBSCRIBE →"}
              </button>
            </div>
            {busy && <InlineStatus message="SUBSCRIBING…" status="busy" />}
            {inlineStatus && (
              <InlineStatus
                message={inlineStatus.message}
                status={inlineStatus.status}
              />
            )}
            <p>Occasional updates only. You can unsubscribe at any time.</p>
          </form>
        </section>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto auto",
            gap: 60,
            marginBottom: 60,
            alignItems: "start",
          }}
          className="footer-grid"
        >
          <div>
            <div
              style={{
                background: "var(--warm-white)",
                padding: "12px 16px",
                display: "inline-block",
                marginBottom: 20,
              }}
            >
              <SmartImage
                src={optimizedImageUrl(footerLogo, 160)}
                alt={`${business.name} — Fashion Design Academy`}
                width={192}
                height={192}
                style={{ height: "80px", width: "80px", display: "block" }}
              />
            </div>
            <p
              className="section-label"
              style={{color: "var(--muted-brown)" }}
            >
              {business.tagline}
            </p>
            <p
              style={{
                color: "var(--muted-brown)",
                fontSize: 14,
                marginTop: 16,
                lineHeight: 1.6,
                maxWidth: 300,
              }}
            >
              A creative fashion design academy in Pokhara, Nepal dedicated to
              individuality, craftsmanship and contemporary fashion education
            </p>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p
              className="section-label"
              style={{ color: "var(--muted-brown)", marginBottom: 6 }}
            >
              NAVIGATE
            </p>
            {LINKS.map((l) => (
              <button
                key={l.path}
                type="button"
                onClick={() => go(l.path)}
                className="section-label"
                title={`Go to ${l.label}`}
                style={{
                  color: "var(--muted-brown)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  padding: 0,
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--ivory)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--muted-brown)")
                }
              >
                {l.label.toUpperCase()}
              </button>
            ))}
          </nav>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p
              className="section-label"
              style={{ color: "var(--muted-brown)", marginBottom: 6 }}
            >
              FOLLOW
            </p>
            {socialLinks.map(({ label, url }) =>
              url ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="section-label"
                  title={`Open ${label.toLowerCase()} profile`}
                  style={{
                    color: "var(--muted-brown)",
                    textDecoration: "none",
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--ivory)")}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--muted-brown)")
                  }
                >
                  {label}
                </a>
              ) : (
                <p
                  key={label}
                  className="section-label"
                  style={{ color: "var(--muted-brown)" }}
                >
                  {label}
                </p>
              ),
            )}
            <div style={{ marginTop: 16 }}>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 4 }}
              >
                CONTACT
              </p>
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: 14,
                }}
              >
                {business.email}
              </p>
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: 14,
                }}
              >
                {business.location}
              </p>
            </div>
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(139,107,74,0.12)",
            paddingTop: 24,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <p className="section-label" style={{ color: "var(--muted-brown)" }}>
            © 2026 AAUJAR BY AJITA. ALL RIGHTS RESERVED.
          </p>
          <p className="section-label" style={{ color: "var(--muted-brown)" }}>
            POKHARA · NEPAL
          </p>
        </div>
      </div>
      {subscriptionResult && (
        <FormStatusModal
          status={subscriptionResult.status}
          label={
            subscriptionResult.status === "success"
              ? "SUBSCRIPTION RECORDED"
              : "SUBSCRIPTION NOT SAVED"
          }
          title={subscriptionResult.title}
          message={subscriptionResult.message}
          actionLabel="CLOSE"
          onClose={() => {
            clearQueryParam("subscription")
            setSubscriptionResult(null)
            setInlineStatus(null)
          }}
        />
      )}
    </footer>
  )
}
