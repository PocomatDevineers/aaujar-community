import { useNavigate } from "react-router"
import { useAdmin } from "@/admin/context/AdminContext"
import { logoutSession } from "@/shared/utils/api"

export default function AdminHeader() {
  const navigate = useNavigate()
  const {
    title,
    currentUser,
    notificationTotal,
    notificationOpen,
    toggleNotifications,
    newInquiries,
    newApplications,
    newSubscribers,
    lowStockProducts,
    setView,
    setInquiryStatusFilter,
    setProductSort,
    closeNotifications,
    adminTheme,
    toggleAdminTheme,
  } = useAdmin()

  return (
    <header className="admin-header">
      <div>
        <p className="section-label">AAUJAR ADMIN / {title.toUpperCase()}</p>
        <h1>{title}</h1>
      </div>
      <div className="admin-header-actions">
        <div
          className="admin-user-chip"
          title={`Signed in as ${currentUser?.email || currentUser?.name || "Admin"}`}
        >
          <span className="admin-user-avatar">
            {currentUser?.name?.charAt(0)?.toUpperCase() || "A"}
          </span>
          <span className="admin-user-details">
            <strong>{currentUser?.name || "Admin"}</strong>
            <small>
              {currentUser?.role || "Staff"}
              {currentUser?.email ? ` · ${currentUser.email}` : ""}
            </small>
          </span>
        </div>
        <div className="admin-notification-center">
          <button
            type="button"
            className="admin-icon-button"
            onClick={toggleNotifications}
            title={notificationOpen ? "Close notifications" : "Open notifications"}
            aria-label={
              notificationOpen ? "Close notifications" : "Open notifications"
            }
            aria-expanded={notificationOpen}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" />
              <path d="M10 21h4" />
            </svg>
            {notificationTotal > 0 && (
              <span>
                {notificationTotal > 99 ? "99+" : notificationTotal}
              </span>
            )}
          </button>
          {notificationOpen && (
            <div className="admin-notification-popover">
              <div>
                <p className="section-label">NOTIFICATIONS</p>
                <strong>{notificationTotal} items need attention</strong>
              </div>
              <button
                type="button"
                title="View new inquiries"
                onClick={() => {
                  setView("inquiries")
                  setInquiryStatusFilter("New")
                  closeNotifications()
                }}
              >
                <span>{newInquiries}</span>
                <div>
                  <strong>New inquiries</strong>
                  <p>Product and contact requests</p>
                </div>
              </button>
              <button
                type="button"
                title="View new applications"
                onClick={() => {
                  setView("inquiries")
                  setInquiryStatusFilter("New")
                  closeNotifications()
                }}
              >
                <span>{newApplications}</span>
                <div>
                  <strong>New applications</strong>
                  <p>Admission forms awaiting review</p>
                </div>
              </button>
              <button
                type="button"
                title="View new subscribers"
                onClick={() => {
                  setView("subscribers")
                  closeNotifications()
                }}
              >
                <span>{newSubscribers}</span>
                <div>
                  <strong>New subscribers</strong>
                  <p>Since your last notification check</p>
                </div>
              </button>
              <button
                type="button"
                title="View low-stock products"
                onClick={() => {
                  setView("products")
                  setProductSort("stock")
                  closeNotifications()
                }}
              >
                <span>{lowStockProducts}</span>
                <div>
                  <strong>Low-stock products</strong>
                  <p>Fewer than three units available</p>
                </div>
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          className="admin-icon-button"
          onClick={toggleAdminTheme}
          title={`Switch to ${
            adminTheme === "light" ? "dark" : "light"
          } appearance`}
          aria-label={`Switch to ${
            adminTheme === "light" ? "dark" : "light"
          } appearance`}
        >
          {adminTheme === "light" ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={() =>
            window.open("/", "_blank", "noopener,noreferrer")
          }
          title="View public website in a new tab"
        >
          VIEW WEBSITE ↗
        </button>
        <button
          type="button"
          title="Log out of admin"
          onClick={() => {
            void logoutSession().finally(() => {
              navigate("/admin-login", { replace: true })
            })
          }}
        >
          LOG OUT
        </button>
      </div>
    </header>
  )
}
