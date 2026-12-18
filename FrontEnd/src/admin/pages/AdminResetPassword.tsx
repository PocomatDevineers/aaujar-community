import { useState, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router"
import aaujarLogo from "@/assets/aaujar-logo.png"
import FormStatusModal from "@/shared/components/FormStatusModal"
import { apiPost } from "@/shared/utils/api"

export default function AdminResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") || ""
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    if (!token) {
      setError("This reset link is missing its token. Request a new one.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    setBusy(true)
    try {
      await apiPost("/api/auth/reset-password", { token, newPassword })
      setDone(true)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The password could not be reset.",
      )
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
          <h1>Choose a new way in.</h1>
          <p>Set a fresh password for your AAUJAR administrator account.</p>
        </div>
        <p className="admin-login-location">POKHARA · NEPAL</p>
      </section>

      <section className="admin-login-panel">
        <div className="admin-login-form-wrap">
          <p className="section-label">PASSWORD SUPPORT</p>
          <h2>Reset password</h2>
          <p className="admin-login-intro">
            Enter a new password of at least eight characters, then confirm it.
          </p>

          <form
            onSubmit={submit}
            className="admin-login-form"
            aria-busy={busy}
          >
            <label>
              <span>NEW PASSWORD</span>
              <input
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  setError("")
                }}
              />
            </label>
            <label>
              <span>CONFIRM NEW PASSWORD</span>
              <input
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setError("")
                }}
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
              {busy ? "RESETTING…" : "SET NEW PASSWORD →"}
            </button>
          </form>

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

      {done && (
        <FormStatusModal
          status="success"
          label="PASSWORD RESET"
          title="Your password has been changed."
          message="Sign in with your new password to continue to the dashboard."
          actionLabel="BACK TO SIGN IN"
          onClose={() => navigate("/admin-login")}
        />
      )}
    </main>
  )
}
