import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"
import aaujarLogo from "@/assets/aaujar-logo.png"
import FormStatusModal from "@/shared/components/FormStatusModal"
import { apiPost } from "@/shared/utils/api"

export default function AdminForgotPassword() {
  const [email, setEmail] = useState("")
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await apiPost("/api/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      })
      setConfirmed(true)
    } catch {
      setError("The reset request could not be sent. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-brand">
        <button
          type="button"
          onClick={() => navigate("/")}
          title="Return to AAUJAR website"
          aria-label="Return to AAUJAR website"
        >
          <span>
            <img src={aaujarLogo} alt="AAUJAR by Ajita" />
          </span>
        </button>
        <div>
          <p className="section-label">ACCOUNT RECOVERY</p>
          <h1>Return to the work behind the vision.</h1>
          <p>
            Submit your administrator email to record a secure password recovery
            request.
          </p>
        </div>
        <p className="admin-login-location">POKHARA · NEPAL</p>
      </section>

      <section className="admin-login-panel">
        <div className="admin-login-form-wrap">
          <p className="section-label">PASSWORD SUPPORT</p>
          <h2>Forgot password?</h2>
          <p className="admin-login-intro">
            Enter the email connected to your administrator account. We will
            confirm that your recovery request has been received.
          </p>

          <form
            onSubmit={submit}
            className="admin-login-form"
            aria-busy={busy}
          >
            <label>
              <span>ADMIN EMAIL ADDRESS</span>
              <input
                required
                autoFocus
                autoComplete="email"
                type="email"
                maxLength={254}
                inputMode="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError("")
                }}
                placeholder="admin@example.com"
              />
            </label>
            {error && (
              <div className="admin-login-error" role="alert">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="admin-login-submit"
            >
              {busy ? "SENDING…" : "SEND RESET LINK →"}
            </button>
          </form>

          <div className="admin-reset-note">
            <p className="section-label">SECURITY NOTE</p>
            <p>
              For privacy, the confirmation will not reveal whether an
              administrator account exists for the entered email.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin-login")}
            className="admin-login-back"
            title="Back to admin sign in"
          >
            ← BACK TO ADMIN SIGN IN
          </button>
        </div>
      </section>

      {confirmed && (
        <FormStatusModal
          status="success"
          label="RESET REQUEST RECEIVED"
          title="Check your recovery instructions."
          message="If that email belongs to an active administrator account, a password reset link has been sent. The link expires in 30 minutes."
          actionLabel="BACK TO SIGN IN"
          onClose={() => navigate("/admin-login")}
        />
      )}
    </main>
  )
}
