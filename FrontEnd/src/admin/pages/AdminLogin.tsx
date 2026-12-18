import { useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router"
import aaujarLogo from "@/assets/aaujar-logo.png"
import {
  apiPost,
  hasSession,
  markSession,
  setSessionUser,
} from "@/shared/utils/api"

export default function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  if (hasSession()) {
    return <Navigate to="/admin" replace />
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const response = await apiPost("/api/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      console.log(response.message)

      markSession()
      setSessionUser(response.user ?? null)
      navigate("/admin", { replace: true })
    } catch {
      setError(
        "The email or password is incorrect. Please re-enter your admin credentials.",
      )
      setPassword("")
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
          <p className="section-label">AAUJAR ADMINISTRATION</p>
          <h1>Manage the craft behind the vision.</h1>
          <p>
            Secure access for the AAUJAR team to manage products, inquiries,
            gallery content, student work and business information.
          </p>
        </div>
        <p className="admin-login-location">POKHARA · NEPAL</p>
      </section>

      <section className="admin-login-panel">
        <div className="admin-login-form-wrap">
          <p className="section-label">AUTHORIZED ACCESS</p>
          <h2>Admin sign in</h2>
          <p className="admin-login-intro">
            Enter your administrator credentials to continue to the dashboard.
          </p>

          <form
            onSubmit={submit}
            className="admin-login-form"
            aria-busy={busy}
          >
            <label>
              <span>EMAIL ADDRESS</span>
              <input
                required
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
            <label>
              <span>PASSWORD</span>
              <div>
                <input
                  required
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
                  maxLength={128}
                  minLength={1}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError("")
                  }}
                  placeholder="Enter password"
                />
                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
              </div>
            </label>
            <button
              type="button"
              onClick={() => navigate("/admin-forgot-password")}
              className="admin-forgot-link"
            >
              FORGOT PASSWORD?
            </button>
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
              {busy ? "SIGNING IN…" : "SIGN IN TO ADMIN →"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="admin-login-back"
            title="Return to AAUJAR website"
          >
            ← RETURN TO WEBSITE
          </button>
        </div>
      </section>
    </main>
  )
}
