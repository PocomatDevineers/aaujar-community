import { useEffect, useState, type FormEvent } from "react"
import { I, COURSES } from "@/shared/data/data"
import { storeGeneralInquiry } from "@/shared/data/generalInquiries"
import FormStatusModal from "@/shared/components/FormStatusModal"
import HoneypotField from "@/shared/components/HoneypotField"
import InlineStatus from "@/shared/components/InlineStatus"
import { useAsyncAction } from "@/shared/hooks/useAsyncAction"
import { clearQueryParam } from "@/shared/utils/url"

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  course: "",
  education: "",
  why: "",
  portfolio: "",
  message: "",
}

const STEPS = [
  {
    num: "01",
    label: "CHOOSE YOUR COURSE",
    desc: "Browse our programmes and find the one that fits your level, goals and creative interests.",
  },
  {
    num: "02",
    label: "COMPLETE THE FORM",
    desc: "Fill out our admission form with your details, background and a brief statement of interest.",
  },
  {
    num: "03",
    label: "MEET OUR TEAM",
    desc: "We invite shortlisted applicants for a brief studio conversation with Ajita.",
  },
  {
    num: "04",
    label: "BEGIN YOUR JOURNEY",
    desc: "Upon acceptance, you'll receive your welcome kit and studio schedule.",
  },
]

export default function Admission() {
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

  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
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
          source: "admission",
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: `Admission: ${form.course}`,
          date: new Date().toLocaleDateString(),
          status: "New",
          course: form.course,
          educationalBackground: form.education.trim(),
          portfolio: form.portfolio.trim(),
          motivation: form.why.trim(),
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
  const { busy, run } = useAsyncAction(submitApplication)

  return (
    <div>
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          height: "100vh",
          minHeight: 700,
          background: "var(--charcoal)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{ position: "absolute", inset: 0 }}
          className="img-zoom overflow-hidden"
        >
          <img
            src={I.designers3}
            alt="Fashion studio"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.45,
            }}
            className="animate-hero-zoom"
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to right, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0.2))",
            }}
          />
        </div>
        <div
          className="animate-fade-up delay-200"
          style={{
            position: "relative",
            zIndex: 1,
            padding: "0 48px",
            maxWidth: 1440,
            width: "100%",
          }}
        >
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 16 }}
          >
            ADMISSION / 07
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
            }}
          >
            <span
              style={{ display: "block", fontSize: "clamp(3.5rem,10vw,10rem)" }}
            >
              YOUR
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(3.5rem,10vw,10rem)",
                color: "var(--champagne)",
              }}
            >
              DESIGN
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(3.5rem,10vw,10rem)" }}
            >
              JOURNEY
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(3.5rem,10vw,10rem)" }}
            >
              STARTS HERE.
            </span>
          </h1>
        </div>
      </section>

      {/* ── THE PROCESS ── */}
      <section
        style={{ background: "var(--warm-white)", padding: "100px 40px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 12 }}
          >
            THE ADMISSION PROCESS
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem,4vw,3.5rem)",
              color: "var(--charcoal)",
              marginBottom: 60,
            }}
          >
            FOUR SIMPLE STEPS.
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 2,
            }}
          >
            {STEPS.map((s) => (
              <div
                key={s.num}
                style={{
                  padding: "40px 32px",
                  background: "var(--ivory)",
                  borderTop: "2px solid var(--charcoal)",
                }}
              >
                <p
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    color: "var(--charcoal)",
                    fontSize: "3rem",
                    marginBottom: 12,
                    opacity: 0.15,
                  }}
                >
                  {s.num}
                </p>
                <p
                  className="section-label"
                  style={{ color: "var(--charcoal)", marginBottom: 12 }}
                >
                  {s.label}
                </p>
                <p
                  style={{
                    color: "var(--muted-brown)",
                    fontSize: "0.97rem",
                    lineHeight: 1.7,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Image strip ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 4,
        }}
      >
        {[I.sketch, I.sewingAtlr, I.modelGreen, I.studio].map((src, i) => (
          <div
            key={i}
            className="img-zoom"
            style={{
              overflow: "hidden",
              background: "var(--champagne)",
              height: 300,
            }}
          >
            <img
              src={src}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ))}
      </div>

      {/* ── APPLICATION FORM ── */}
      <section style={{ background: "var(--ivory)", padding: "100px 40px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 12 }}
          >
            APPLICATION FORM
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem,4vw,3.5rem)",
              color: "var(--charcoal)",
              marginBottom: 12,
            }}
          >
            APPLY TO AAUJAR.
          </h2>
          <p
            style={{
              color: "var(--muted-brown)",
              fontSize: "0.97rem",
              marginBottom: 56,
              lineHeight: 1.6,
            }}
          >
            Fill out this form and we will be in touch within 3–5 working days
            to discuss next steps.
          </p>
          <form
            onSubmit={run}
            aria-busy={busy}
            style={{ display: "flex", flexDirection: "column", gap: 0 }}
          >
            <HoneypotField value={honeypot} onChange={setHoneypot} />
            {[
              {
                k: "name",
                label: "FULL NAME",
                type: "text",
                ph: "Your full name",
                autoComplete: "name",
                maxLength: 80,
                pattern: undefined as string | undefined,
                inputMode: undefined as string | undefined,
                minLength: 2,
              },
              {
                k: "email",
                label: "EMAIL ADDRESS",
                type: "email",
                ph: "your@email.com",
                autoComplete: "email",
                maxLength: 254,
                pattern: undefined as string | undefined,
                inputMode: "email" as string | undefined,
                minLength: undefined as number | undefined,
              },
              {
                k: "phone",
                label: "PHONE NUMBER",
                type: "tel",
                ph: "Your phone number",
                autoComplete: "tel",
                maxLength: 20,
                pattern: "[+0-9()\\-\\s]{7,20}",
                inputMode: "tel" as string | undefined,
                minLength: undefined as number | undefined,
              },
              {
                k: "education",
                label: "EDUCATIONAL BACKGROUND",
                type: "text",
                ph: "Your highest level of education",
                autoComplete: "off",
                maxLength: 120,
                pattern: undefined as string | undefined,
                inputMode: undefined as string | undefined,
                minLength: 2,
              },
              {
                k: "portfolio",
                label: "PORTFOLIO LINK (OPTIONAL)",
                type: "url",
                ph: "https://your-portfolio.com",
                autoComplete: "url",
                maxLength: 300,
                pattern: undefined as string | undefined,
                inputMode: "url" as string | undefined,
                minLength: undefined as number | undefined,
              },
            ].map((f) => (
              <div
                key={f.k}
                style={{
                  borderBottom: "1px solid rgba(139,107,74,0.2)",
                  padding: "22px 0",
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
                  required={f.k !== "portfolio"}
                  type={f.type}
                  value={form[(f.k as keyof typeof form)]}
                  onChange={set(f.k)}
                  placeholder={f.ph}
                  autoComplete={f.autoComplete}
                  maxLength={f.maxLength}
                  pattern={f.pattern}
                  inputMode={f.inputMode as any}
                  minLength={f.minLength}
                  title={f.k === "phone" ? "Enter a valid phone number" : undefined}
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
                padding: "22px 0",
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
                COURSE OF INTEREST
              </label>
              <select
                required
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
                padding: "22px 0",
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
                WHY DO YOU WANT TO STUDY FASHION?
              </label>
              <textarea
                required
                rows={5}
                value={form.why}
                onChange={set("why")}
                placeholder="Tell us what draws you to fashion design and what you hope to achieve..."
                minLength={20}
                maxLength={3000}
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
            <div
              style={{
                borderBottom: "1px solid rgba(139,107,74,0.2)",
                padding: "22px 0",
                marginBottom: 48,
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
                ADDITIONAL MESSAGE
              </label>
              <textarea
                rows={3}
                value={form.message}
                onChange={set("message")}
                placeholder="Anything else you'd like us to know..."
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
                      ? "Application confirmed. Thank you."
                      : "Confirmation email sent. Check your inbox."
                    : "Application could not be submitted. Please try again."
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
              {busy ? "SENDING…" : "APPLY TO AAUJAR ↗"}
            </button>
          </form>
        </div>
      </section>

      {/* ── Final image ── */}
      <section
        style={{
          position: "relative",
          height: 400,
          overflow: "hidden",
          background: "var(--charcoal)",
        }}
      >
        <img
          src={I.runway2}
          alt="Fashion show"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.45,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              fontSize: "clamp(1.5rem,4vw,3rem)",
              textAlign: "center",
              letterSpacing: "0.1em",
              fontStyle: "italic",
            }}
          >
            &ldquo;Fashion is not just what you wear.
            <br />
            It is who you are becoming.&rdquo;
          </p>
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
                ? "Application confirmed."
                : "Check your inbox."
              : "Your application could not be submitted."
          }
          message={
            submitStatus === "success"
              ? inquiryConfirmed
                ? "Thank you for applying to AAUJAR. Our admissions team will contact you within 3–5 working days."
                : "We sent a confirmation link to your email. Your application will be saved only after you confirm."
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
