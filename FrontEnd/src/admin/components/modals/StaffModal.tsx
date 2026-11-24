import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { type StaffMember } from "@/shared/data/staff"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

export default function StaffModal() {
  const {
    staff,
    isAdmin,
    staffDraft,
    setStaffDraft,
    handleStaffImage,
    saveStaffMember,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setStaffDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(staffDraft))
  const saving = busyAction === "saveStaffMember"
  const uploading = busyAction === "upload:staff"
  const busy = saving || uploading
  const isNew = !staff.some((member) => member.id === staffDraft?.id)

  if (!staffDraft) return null

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-staff-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-staff-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">TEAM ACCOUNT</p>
            <h2 id="admin-staff-modal-title">
              {isNew ? "Create new admin" : "Edit team member"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close staff form"
            aria-label="Close staff form"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <line x1="3" y1="3" x2="17" y2="17" />
              <line x1="17" y1="3" x2="3" y2="17" />
            </svg>
          </button>
        </div>
        <form onSubmit={saveStaffMember}>
          <div className="admin-product-form">
            <label className="full">
              <span>FULL NAME</span>
              <input
                required
                value={staffDraft.name}
                aria-invalid={Boolean(formErrors.name)}
                aria-describedby={formErrors.name ? "staff-name-error" : undefined}
                onChange={(event) => {
                  clearFormError("name")
                  setStaffDraft({ ...staffDraft, name: event.target.value })
                }}
              />
              <FieldError id="staff-name-error" message={formErrors.name} />
            </label>
            <label>
              <span>EMAIL ADDRESS</span>
              <input
                required
                type="email"
                value={staffDraft.email}
                aria-invalid={Boolean(formErrors.email)}
                aria-describedby={formErrors.email ? "staff-email-error" : undefined}
                onChange={(event) => {
                  clearFormError("email")
                  setStaffDraft({
                    ...staffDraft,
                    email: event.target.value,
                  })
                }}
              />
              <FieldError id="staff-email-error" message={formErrors.email} />
            </label>
            {isNew && (
              <label className="full">
                <span>PASSWORD</span>
                <input
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={staffDraft.password ?? ""}
                  aria-invalid={Boolean(formErrors.password)}
                  aria-describedby={
                    formErrors.password ? "staff-password-error" : undefined
                  }
                  onChange={(event) => {
                    clearFormError("password")
                    setStaffDraft({
                      ...staffDraft,
                      password: event.target.value,
                    })
                  }}
                />
                <FieldError
                  id="staff-password-error"
                  message={formErrors.password}
                />
              </label>
            )}
            <label>
              <span>PHONE NUMBER</span>
              <input
                required
                type="tel"
                value={staffDraft.phone}
                onChange={(event) =>
                  setStaffDraft({
                    ...staffDraft,
                    phone: event.target.value,
                  })
                }
              />
            </label>
            <label className="full">
              <span>JOB TITLE</span>
              <input
                required
                placeholder="Studio Coordinator"
                value={staffDraft.jobTitle}
                onChange={(event) =>
                  setStaffDraft({
                    ...staffDraft,
                    jobTitle: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>ACCOUNT ROLE</span>
              <select
                value={staffDraft.role}
                disabled={!isAdmin || busy}
                title={
                  isAdmin
                    ? "Change account role"
                    : "Only administrators can change account roles"
                }
                onChange={(event) =>
                  setStaffDraft({
                    ...staffDraft,
                    role: event.target.value as StaffMember["role"],
                  })
                }
              >
                <option value="Admin">Admin</option>
                <option value="Staff">Staff</option>
              </select>
            </label>
            <label>
              <span>ACCOUNT STATUS</span>
              <select
                value={staffDraft.status}
                onChange={(event) =>
                  setStaffDraft({
                    ...staffDraft,
                    status: event.target.value as StaffMember["status"],
                  })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
            <label className="full admin-file-field">
              <span>PROFILE IMAGE (OPTIONAL)</span>
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading image" : "Choose profile image"}
                onChange={handleStaffImage}
              />
              {staffDraft.avatar && (
                <SmartImage src={staffDraft.avatar} alt="Profile preview" />
              )}
            </label>
          </div>
          <div className="admin-account-note">
            {isNew
              ? "Choose a password with at least 8 characters. Share the sign-in details securely."
              : "Leave account fields unchanged to keep the current password."}
          </div>
          <FieldError
            id="staff-form-error"
            message={formErrors.staffForm}
          />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving ? "SAVING…" : "SAVE ACCOUNT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
