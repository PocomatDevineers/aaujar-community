import { useAdmin } from "@/admin/context/AdminContext"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { formatDateTime } from "@/shared/utils/date"

export default function OverviewView() {
  const { products, galleryItems } = useSiteData()
  const { productInquiries, generalInquiries, setView } = useAdmin()
  const newInquiryCount =
    productInquiries.filter((item) => item.status === "New").length +
    generalInquiries.filter((item) => item.status === "New").length

  return (
    <div className="admin-view">
      <section className="admin-stats" aria-label="Website overview">
        {[
          {
            value: products.length,
            label: "Products",
            note: "Shop catalogue",
          },
          {
            value: products.reduce((sum, item) => sum + item.stock, 0),
            label: "Units in stock",
            note: "Across all products",
          },
          {
            value: galleryItems.length,
            label: "Gallery images",
            note: "Published archive",
          },
          {
            value: newInquiryCount,
            label: "New inquiries",
            note: "Awaiting review",
          },
        ].map((stat, index) => (
          <article key={stat.label} className="admin-stat-card">
            <span>0{index + 1}</span>
            <strong>{stat.value}</strong>
            <h2>{stat.label}</h2>
            <p>{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="admin-dashboard-grid">
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="section-label">RECENT ACTIVITY</p>
              <h2>Latest inquiries</h2>
            </div>
            <button
              type="button"
              onClick={() => setView("inquiries")}
              title="View all inquiries"
            >
              VIEW ALL →
            </button>
          </div>
          <div className="admin-table">
            {generalInquiries.slice(0, 3).map((inquiry) => (
              <div key={inquiry.id} className="admin-table-row">
                <span className="admin-avatar">{inquiry.name.charAt(0)}</span>
                <div>
                  <strong>{inquiry.name}</strong>
                  <p>{inquiry.subject}</p>
                </div>
                <time>{formatDateTime(inquiry.date)}</time>
                <span
                  className={
                    inquiry.status === "New"
                      ? "admin-badge new"
                      : "admin-badge"
                  }
                >
                  {inquiry.status}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="admin-panel admin-publishing-panel">
          <p className="section-label">SHOP STATUS</p>
          <h2>Inventory overview</h2>
          <div className="admin-progress-list">
            {[
              {
                label: "Products with images",
                value: Math.round(
                  (products.filter((item) => item.image).length /
                    products.length) *
                    100,
                ),
              },
              {
                label: "Products in stock",
                value: Math.round(
                  (products.filter((item) => item.stock > 0).length /
                    products.length) *
                    100,
                ),
              },
              {
                label: "Complete descriptions",
                value: Math.round(
                  (products.filter((item) => item.description).length /
                    products.length) *
                    100,
                ),
              },
            ].map((item) => (
              <div key={item.label}>
                <div>
                  <span>{item.label}</span>
                  <strong>{item.value}%</strong>
                </div>
                <span
                  className="admin-progress"
                  role="progressbar"
                  aria-label={item.label}
                  aria-valuenow={item.value}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${item.value}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
