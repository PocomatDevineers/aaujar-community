import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function SettingsView() {
  const { settings, setSettings } = useSiteData()
  const {
    saveSettings,
    handleImageUpload,
    passwordForm,
    setPasswordForm,
    changePassword,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()
  const savingSettings = busyAction === "saveSettings"
  const changingPassword = busyAction === "changePassword"
  const uploadingLogo = busyAction === "upload:settings"

  return (
    <div className="admin-view">
      <form className="admin-settings-grid" onSubmit={saveSettings}>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="section-label">BRAND PROFILE</p>
              <h2>Business information</h2>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="full">
              <span>BUSINESS NAME</span>
              <input
                required
                value={settings.name}
                aria-invalid={Boolean(formErrors.settingsName)}
                aria-describedby={
                  formErrors.settingsName ? "settings-name-error" : undefined
                }
                onChange={(event) => {
                  clearFormError("settingsName")
                  setSettings({ ...settings, name: event.target.value })
                }}
              />
              <FieldError
                id="settings-name-error"
                message={formErrors.settingsName}
              />
            </label>
            <label className="full">
              <span>TAGLINE</span>
              <input
                value={settings.tagline}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    tagline: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>EMAIL</span>
              <input
                required
                type="email"
                value={settings.email}
                aria-invalid={Boolean(formErrors.settingsEmail)}
                aria-describedby={
                  formErrors.settingsEmail ? "settings-email-error" : undefined
                }
                onChange={(event) => {
                  clearFormError("settingsEmail")
                  setSettings({ ...settings, email: event.target.value })
                }}
              />
              <FieldError
                id="settings-email-error"
                message={formErrors.settingsEmail}
              />
            </label>
            <label>
              <span>PHONE</span>
              <input
                required
                value={settings.phone}
                onChange={(event) =>
                  setSettings({ ...settings, phone: event.target.value })
                }
              />
            </label>
            <label className="full">
              <span>LOCATION</span>
              <input
                required
                value={settings.location}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    location: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>INSTAGRAM</span>
              <input
                value={settings.instagram}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    instagram: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>FACEBOOK</span>
              <input
                value={settings.facebook}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    facebook: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>INSTAGRAM PROFILE URL</span>
              <input
                type="url"
                value={settings.instagramUrl}
                placeholder="https://instagram.com/username"
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    instagramUrl: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>FACEBOOK PROFILE URL</span>
              <input
                type="url"
                value={settings.facebookUrl}
                placeholder="https://facebook.com/page"
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    facebookUrl: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>TIKTOK PROFILE URL</span>
              <input
                type="url"
                value={settings.tiktokUrl}
                placeholder="https://tiktok.com/@username"
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    tiktokUrl: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>CURRENCY</span>
              <select
                value={settings.currency}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    currency: event.target.value,
                  })
                }
              >
                <option>NPR</option>
                <option>USD</option>
                <option>INR</option>
              </select>
            </label>
          </div>
        </section>
        <aside className="admin-panel admin-logo-settings">
          <p className="section-label">BRAND ASSET</p>
          <h2>Logo</h2>
          <div>
            <SmartImage src={settings.logo} alt="Current business logo" />
          </div>
          <label className="admin-upload-button">
            {uploadingLogo ? "UPLOADING…" : "UPLOAD NEW LOGO"}
            <input
              type="file"
              accept="image/*"
              disabled={savingSettings || changingPassword || uploadingLogo}
              title={uploadingLogo ? "Uploading logo" : "Choose new logo"}
              onChange={(event) => handleImageUpload(event, "settings")}
            />
          </label>
          <p>
            Use a transparent PNG or JPG. A compact file is best for browser
            preview storage.
          </p>
          <FieldError
            id="settings-form-error"
            message={formErrors.settingsForm}
          />
          {uploadingLogo && (
            <InlineStatus message="UPLOADING…" status="busy" />
          )}
          <button
            type="submit"
            className="admin-save-button"
            disabled={savingSettings || changingPassword || uploadingLogo}
          >
            {savingSettings ? "SAVING…" : "SAVE SETTINGS"}
          </button>
        </aside>
      </form>
      <form className="admin-settings-grid" onSubmit={changePassword}>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="section-label">ACCOUNT SECURITY</p>
              <h2>Change password</h2>
            </div>
          </div>
          <div className="admin-form-grid">
            <label>
              <span>CURRENT PASSWORD</span>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                disabled={savingSettings || changingPassword || uploadingLogo}
                aria-invalid={Boolean(formErrors.currentPassword)}
                aria-describedby={
                  formErrors.currentPassword ? "current-password-error" : undefined
                }
                onChange={(event) => {
                  clearFormError("currentPassword")
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: event.target.value,
                  })
                }}
              />
              <FieldError
                id="current-password-error"
                message={formErrors.currentPassword}
              />
            </label>
            <label>
              <span>NEW PASSWORD</span>
              <input
                required
                minLength={8}
                type="password"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                disabled={savingSettings || changingPassword || uploadingLogo}
                aria-invalid={Boolean(formErrors.newPassword)}
                aria-describedby={
                  formErrors.newPassword ? "new-password-error" : undefined
                }
                onChange={(event) => {
                  clearFormError("newPassword")
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: event.target.value,
                  })
                }}
              />
              <FieldError
                id="new-password-error"
                message={formErrors.newPassword}
              />
            </label>
            <label>
              <span>CONFIRM NEW PASSWORD</span>
              <input
                required
                minLength={8}
                type="password"
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                disabled={savingSettings || changingPassword || uploadingLogo}
                aria-invalid={Boolean(formErrors.confirmPassword)}
                aria-describedby={
                  formErrors.confirmPassword
                    ? "confirm-password-error"
                    : undefined
                }
                onChange={(event) => {
                  clearFormError("confirmPassword")
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: event.target.value,
                  })
                }}
              />
              <FieldError
                id="confirm-password-error"
                message={formErrors.confirmPassword}
              />
            </label>
          </div>
          <FieldError
            id="password-form-error"
            message={formErrors.passwordForm}
          />
          <button
            type="submit"
            className="admin-save-button"
            disabled={savingSettings || changingPassword || uploadingLogo}
          >
            {changingPassword ? "CHANGING…" : "UPDATE PASSWORD"}
          </button>
        </section>
      </form>
    </div>
  )
}
