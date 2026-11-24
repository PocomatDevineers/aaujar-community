import SmartImage from "@/shared/components/SmartImage"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function AdminSidebar() {
  const { settings } = useSiteData()
  const {
    adminMenuOpen,
    setAdminMenuOpen,
    toggleAdminMenu,
    NAV_ITEMS,
    view,
    setView,
    isAdmin,
    notificationOpen,
    closeNotifications,
  } = useAdmin()
  const visibleNavItems = isAdmin
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.id !== "staff")

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-top">
        <button
          type="button"
          onClick={() =>
            window.open("/", "_blank", "noopener,noreferrer")
          }
          className="admin-logo"
          title="Open AAUJAR website in a new tab"
          aria-label="Open AAUJAR website in a new tab"
        >
          <span>
            <SmartImage src={settings.logo} alt="AAUJAR by Ajita" />
          </span>
        </button>
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={toggleAdminMenu}
          title={adminMenuOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={adminMenuOpen}
          aria-controls="admin-navigation"
          aria-label={adminMenuOpen ? "Close admin menu" : "Open admin menu"}
        >
          {adminMenuOpen ? (
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <line x1="3" y1="3" x2="19" y2="19" />
              <line x1="19" y1="3" x2="3" y2="19" />
            </svg>
          ) : (
            <svg
              width="24"
              height="18"
              viewBox="0 0 24 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <line x1="0" y1="1" x2="24" y2="1" />
              <line x1="0" y1="9" x2="24" y2="9" />
              <line x1="0" y1="17" x2="24" y2="17" />
            </svg>
          )}
        </button>
      </div>
      <div className="admin-side-label">ADMINISTRATION</div>
      <nav
        id="admin-navigation"
        className={
          adminMenuOpen ? "admin-navigation open" : "admin-navigation"
        }
        aria-label="Admin navigation"
      >
        {visibleNavItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setView(item.id)
              setAdminMenuOpen(false)
              if (notificationOpen) closeNotifications()
            }}
            className={
              view === item.id ? "admin-nav-item active" : "admin-nav-item"
            }
            title={`Open ${item.label}`}
          >
            <span>{item.index}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <span className="admin-status-dot" />
        Live site
      </div>
    </aside>
  )
}
