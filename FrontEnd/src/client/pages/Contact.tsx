import { useEffect, useState, type FormEvent } from "react"
import { I, COURSES } from "@/shared/data/data"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { storeGeneralInquiry } from "@/shared/data/generalInquiries"
import FormStatusModal from "@/shared/components/FormStatusModal"
import HoneypotField from "@/shared/components/HoneypotField"
import InlineStatus from "@/shared/components/InlineStatus"
import { useAsyncAction } from "@/shared/hooks/useAsyncAction"
import { clearQueryParam } from "@/shared/utils/url"

const EMPTY_FORM = { name: "", email: "", phone: "", course: "", message: "" }

export default function Contact() {
  const { settings: business } = useSiteData()
  const [form, setForm] = useState(EMPTY_FORM)
  const [honeypot, setHoneypot] = useState("")
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(
    null,
  )
  const [inquiryConfirmed, setInquiryConfirmed] = useState(false)

  useEffect(() => {
    const url = new URL(window.location.href)
    const inquiryStatus = url.searchParams.get("inquiry")
    if (!inquiryStatus) return
    setInquiryConfirmed(inquiryStatus === "confirmed")
    setSubmitStatus(inquiryStatus === "invalid" ? "error" : "success")
  }, [])

  const set =
    (k: string) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
      setSubmitStatus(null)
      setInquiryConfirmed(false)
      setForm((p) => ({ ...p, [k]: e.target.value }))
    }

  const submitInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (honeypot.trim()) {
      setForm(EMPTY_FORM)
      setHoneypot("")
      setInquiryConfirmed(false)
      setSubmitStatus("success")
      return
    }
    try {
      await storeGeneralInquiry(
        {
          id: String(Date.now()),
          source: "contact",
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: form.course
            ? `Course inquiry: ${form.course}`
            : "General contact inquiry",
          date: new Date().toLocaleDateString(),
          status: "New",
          course: form.course,
          educationalBackground: "",
          portfolio: "",
          motivation: "",
          message: form.message.trim(),
        },
      )
      setForm(EMPTY_FORM)
      setInquiryConfirmed(false)
      setSubmitStatus("success")
    } catch {
      setSubmitStatus("error")
    }
  }
  const { busy, run } = useAsyncAction(submitInquiry)

  return (
    <div>
      {/* ── HERO — dark with huge type ── */}
      <section
        style={{
          position: "relative",
          minHeight: "100vh",
          background: "var(--charcoal)",
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
        }}
      >
        {/* Left: type */}
        <div
          style={{
            padding: "120px 48px 80px 60px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <p
            className="section-label animate-fade-up delay-200"
            style={{ color: "var(--muted-brown)", marginBottom: 24 }}
          >
            CONTACT / 06
          </p>
          <h1
            className="animate-fade-up delay-400"
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
              marginBottom: 48,
            }}
          >
            <span
              style={{ display: "block", fontSize: "clamp(4rem,9vw,9rem)" }}
            >
              LET&apos;S
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(4rem,9vw,9rem)",
                color: "var(--champagne)",
              }}
            >
              CREATE
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,9vw,9rem)" }}
            >
              SOMETHING.
            </span>
          </h1>
          {/* Contact info */}
          <div
            className="animate-fade-up delay-600"
            style={{ display: "flex", flexDirection: "column", gap: 0 }}
          >
            <p
              style={{
                fontFamily: "'Playfair Display', serif",
                color: "var(--ivory)",
                fontSize: "1.2rem",
                marginBottom: 4,
              }}
            >
              {business.name}
            </p>
            <p
              style={{
                color: "var(--muted-brown)",
                fontSize: "0.97rem",
                marginBottom: 32,
              }}
            >
              Fashion Design Academy, {business.location}
            </p>
            {[
              ["EMAIL", business.email],
              ["PHONE", business.phone],
              ["INSTAGRAM", business.instagram],
              ["FACEBOOK", business.facebook],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  gap: 24,
                  borderTop: "1px solid rgba(139,107,74,0.15)",
                  padding: "14px 0",
                  alignItems: "baseline",
                }}
              >
                <span
                  className="section-label"
                  style={{
                    color: "var(--muted-brown)",
                    width: 80,
                    flexShrink: 0,
                  }}
                >
                  {k}
                </span>
                <span
                  style={{ color: "var(--champagne)", fontSize: "0.97rem" }}
                >
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Right: portrait */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            background: "var(--deep-brown)",
          }}
          className="img-zoom"
        >
          <img
            src={I.cta}
            alt="Aaujar studio"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.7,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to left, transparent 60%, rgba(17,16,16,0.4))",
            }}
          />
        </div>
      </section>

      {/* ── CONTACT FORM ── */}
      <section style={{ background: "var(--ivory)", padding: "100px 40px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 12 }}
          >
            SEND AN INQUIRY
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem,4vw,3.5rem)",
              color: "var(--charcoal)",
              marginBottom: 48,
            }}
          >
            WE&apos;D LOVE TO HEAR FROM YOU.
          </h2>
          <form
            onSubmit={run}
            aria-busy={busy}
            style={{ display: "flex", flexDirection: "column", gap: 0 }}
          >
            <HoneypotField value={honeypot} onChange={setHoneypot} />
            {[
              {
                name: "name",
                label: "NAME",
                type: "text",
                placeholder: "Your full name",
                autoComplete: "name",
                maxLength: 80,
                pattern: undefined as string | undefined,
                inputMode: undefined as string | undefined,
              },
              {
                name: "email",
                label: "EMAIL",
                type: "email",
                placeholder: "Your email address",
                autoComplete: "email",
                maxLength: 254,
                pattern: undefined as string | undefined,
                inputMode: "email" as string | undefined,
              },
              {
                name: "phone",
                label: "PHONE",
                type: "tel",
                placeholder: "Your phone number",
                autoComplete: "tel",
                maxLength: 20,
                pattern: "[+0-9()\\-\\s]{7,20}",
                inputMode: "tel" as string | undefined,
              },
            ].map((f) => (
              <div
                key={f.name}
                style={{
                  borderBottom: "1px solid rgba(139,107,74,0.2)",
                  padding: "24px 0",
                }}
              >
                <label
                  className="section-label"
                  style={{
                    color: "var(--muted-brown)",
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  {f.label}
                </label>
                <input
                  required
                  type={f.type}
                  value={form[(f.name as keyof typeof form)]}
                  onChange={set(f.name)}
                  placeholder={f.placeholder}
                  autoComplete={f.autoComplete}
                  maxLength={f.maxLength}
                  pattern={f.pattern}
                  inputMode={f.inputMode as any}
                  title={f.name === "phone" ? "Enter a valid phone number" : undefined}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "var(--charcoal)",
                    fontSize: "1rem",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                />
              </div>
            ))}
            <div
              style={{
                borderBottom: "1px solid rgba(139,107,74,0.2)",
                padding: "24px 0",
              }}
            >
              <label
                className="section-label"
                style={{
                  color: "var(--muted-brown)",
                  display: "block",
                  marginBottom: 8,
                }}
              >
                COURSE INTERESTED IN
              </label>
              <select
                value={form.course}
                onChange={set("course")}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: form.course
                    ? "var(--charcoal)"
                    : "rgba(139,107,74,0.5)",
                  fontSize: "1rem",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <option value="">Select a course...</option>
                {COURSES.map((c) => (
                  <option key={c.slug} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div
              style={{
                borderBottom: "1px solid rgba(139,107,74,0.2)",
                padding: "24px 0",
                marginBottom: 40,
              }}
            >
              <label
                className="section-label"
                style={{
                  color: "var(--muted-brown)",
                  display: "block",
                  marginBottom: 8,
                }}
              >
                MESSAGE
              </label>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={set("message")}
                placeholder="Tell us about yourself and your interest in fashion design..."
                minLength={10}
                maxLength={2000}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--charcoal)",
                  fontSize: "1rem",
                  fontFamily: "'DM Sans', sans-serif",
                  resize: "none",
                }}
              />
            </div>
            {busy && <InlineStatus message="SENDING…" status="busy" />}
            {submitStatus && (
              <InlineStatus
                message={
                  submitStatus === "success"
                    ? inquiryConfirmed
                      ? "Inquiry confirmed. Thank you."
                      : "Confirmation email sent. Check your inbox."
                    : "Inquiry could not be sent. Please try again."
                }
                status={submitStatus}
              />
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
              aria-busy={busy}
              style={{ alignSelf: "flex-start", fontSize: "0.75rem" }}
            >
              {busy ? "SENDING…" : "SEND INQUIRY ↗"}
            </button>
          </form>
        </div>
      </section>
      {submitStatus && (
        <FormStatusModal
          status={submitStatus}
          label={
            submitStatus === "success"
              ? inquiryConfirmed
                ? "SUBMISSION RECEIVED"
                : "CONFIRMATION EMAIL SENT"
              : "SUBMISSION NOT SENT"
          }
          title={
            submitStatus === "success"
              ? inquiryConfirmed
                ? "Inquiry confirmed."
                : "Check your inbox."
              : "Your inquiry could not be sent."
          }
          message={
            submitStatus === "success"
              ? inquiryConfirmed
                ? "Thank you for contacting AAUJAR. Our team will get back to you shortly."
                : "We sent a confirmation link to your email. Your inquiry will be saved only after you confirm."
              : "Please check your details and try again."
          }
          onClose={() => {
            clearQueryParam("inquiry")
            setSubmitStatus(null)
          }}
        />
      )}
    </div>
  )
}
