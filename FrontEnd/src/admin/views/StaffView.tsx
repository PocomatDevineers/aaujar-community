import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import { useAdmin } from "@/admin/context/AdminContext"

export default function StaffView() {
  const {
    staff,
    currentUser,
    isAdmin,
    setStaffDraft,
    setPendingDeletion,
    deleteStaffMember,
    busyAction,
  } = useAdmin()
  const adminCount = staff.filter((member) => member.role === "Admin").length

  return (
    <div className="admin-view">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">TEAM ACCESS</p>
            <h2>Admins and staff</h2>
          </div>
          {isAdmin && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() =>
                setStaffDraft({
                  id: String(Date.now()),
                  name: "",
                  email: "",
                  phone: "",
                  role: "Admin",
                  jobTitle: "",
                  status: "Active",
                  avatar: "",
                })
              }
            >
              CREATE NEW ADMIN +
            </button>
          )}
        </div>
        <div className="admin-staff-summary">
          <div>
            <strong>
              {staff.filter((member) => member.role === "Admin").length}
            </strong>
            <span>Administrators</span>
          </div>
          <div>
            <strong>
              {staff.filter((member) => member.role === "Staff").length}
            </strong>
            <span>Staff members</span>
          </div>
          <div>
            <strong>
              {
                staff.filter((member) => member.status === "Active").length
              }
            </strong>
            <span>Active accounts</span>
          </div>
        </div>
        <div className="admin-staff-list">
          {staff.map((member) => {
            const isSelf = member.id === currentUser?.id
            const isLastAdmin = member.role === "Admin" && adminCount <= 1
            const editDisabled = Boolean(busyAction) || isSelf
            const editTitle = isSelf
              ? "You cannot edit your own account."
              : `Edit ${member.name}`
            const deleteDisabled = Boolean(busyAction) || isSelf || isLastAdmin
            const deleteTitle = isSelf
              ? "You cannot delete your own account."
              : isLastAdmin
                ? "At least one admin account must remain."
                : `Delete ${member.name}`
            return (
              <article key={member.id}>
                <div className="admin-staff-person">
                  {member.avatar ? (
                    <SmartImage src={member.avatar} alt="" />
                  ) : (
                    <span>{member.name.charAt(0) || "A"}</span>
                  )}
                  <div>
                    <h3>
                      {member.name}
                      {isSelf && <span className="admin-self-badge">YOU</span>}
                    </h3>
                    <p>{member.jobTitle}</p>
                  </div>
                </div>
                <div>
                  <span>ROLE</span>
                  <strong>{member.role}</strong>
                </div>
                <div>
                  <span>CONTACT</span>
                  <a href={`mailto:${member.email}`}>{member.email}</a>
                  <p>{member.phone}</p>
                </div>
                <span
                  className={
                    member.status === "Active"
                      ? "admin-badge active"
                      : "admin-badge"
                  }
                >
                  {member.status}
                </span>
                {isAdmin && (
                  <div className="admin-staff-actions">
                    <button
                      type="button"
                      className={editDisabled ? "admin-action-disabled" : undefined}
                      disabled={editDisabled}
                      title={editTitle}
                      onClick={() => setStaffDraft({ ...member })}
                    >
                      EDIT
                    </button>
                    <button
                      type="button"
                      className={deleteDisabled ? "admin-action-disabled" : undefined}
                      disabled={deleteDisabled}
                      title={deleteTitle}
                      onClick={() =>
                        setPendingDeletion({
                          title: `Delete ${member.name}?`,
                          message:
                            "This team account will be permanently removed from the staff list.",
                          onConfirm: () => deleteStaffMember(member.id),
                        })
                      }
                    >
                      DELETE
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
        {staff.length === 0 && (
          <EmptyState
            label="NO TEAM ACCOUNTS"
            title="Add your first admin."
            message="Team accounts will appear here once they are created."
          />
        )}
      </section>
    </div>
  )
}
