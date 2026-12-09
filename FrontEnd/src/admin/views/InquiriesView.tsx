import EmptyState from "@/shared/components/EmptyState"
import Pagination from "@/shared/components/Pagination"
import { useAdmin } from "@/admin/context/AdminContext"
import { formatDateTime } from "@/shared/utils/date"

export default function InquiriesView() {
  const {
    exportInquiries,
    inquirySearch,
    setInquirySearch,
    setProductInquiryPage,
    setGeneralInquiryPage,
    inquiryStatusFilter,
    setInquiryStatusFilter,
    inquirySort,
    setInquirySort,
    filteredProductInquiries,
    filteredGeneralInquiries,
    productInquiries,
    generalInquiries,
    visibleProductInquiries,
    productInquiryPages,
    currentProductInquiryPage,
    visibleGeneralInquiries,
    generalInquiryPages,
    currentGeneralInquiryPage,
    setInquiryDetail,
    busyAction,
  } = useAdmin()

  const clearFilters = () => {
    setInquirySearch("")
    setInquiryStatusFilter("ALL")
    setProductInquiryPage(1)
    setGeneralInquiryPage(1)
  }

  return (
    <div className="admin-view">
      <div className="admin-inquiry-toolbar">
        <div>
          <p className="section-label">INQUIRY RECORDS</p>
          <p>Export product, contact and admission inquiries in one file.</p>
        </div>
        <button
          type="button"
          disabled={Boolean(busyAction)}
          title="Export inquiries as CSV"
          onClick={exportInquiries}
        >
          {busyAction === "exportInquiries" ? "EXPORTING…" : "EXPORT AS CSV ↓"}
        </button>
      </div>
      <div className="admin-panel admin-inquiry-filters">
        <div className="collection-search">
          <input
            value={inquirySearch}
            onChange={(event) => {
              setInquirySearch(event.target.value)
              setProductInquiryPage(1)
              setGeneralInquiryPage(1)
            }}
            placeholder="Search name, email, subject, or type..."
            aria-label="Search inquiries"
          />
          {inquirySearch && (
            <button
              type="button"
              onClick={() => setInquirySearch("")}
              title="Clear inquiry search"
              aria-label="Clear inquiry search"
            >
              ×
            </button>
          )}
        </div>
        <select
          value={inquiryStatusFilter}
          onChange={(event) => {
            setInquiryStatusFilter(event.target.value)
            setProductInquiryPage(1)
            setGeneralInquiryPage(1)
          }}
          aria-label="Filter inquiries by status"
        >
          <option value="ALL">All statuses</option>
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={inquirySort}
          onChange={(event) => {
            setInquirySort(event.target.value)
            setProductInquiryPage(1)
            setGeneralInquiryPage(1)
          }}
          aria-label="Sort inquiries"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="status">Status</option>
          <option value="name">Customer name</option>
        </select>
        <span>
          {filteredProductInquiries.length + filteredGeneralInquiries.length}{" "}
          MATCHING INQUIRIES
        </span>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">SHOP</p>
            <h2>Product inquiries</h2>
          </div>
          <span className="admin-count">
            {filteredProductInquiries.length} RESULTS
          </span>
        </div>
        {filteredProductInquiries.length === 0 ? (
          <EmptyState
            label="NO PRODUCT INQUIRIES"
            title={
              productInquiries.length
                ? "No inquiries match your search."
                : "No product inquiries yet."
            }
            message={
              productInquiries.length
                ? "Change the search term or status filter to see more records."
                : "Product quote requests will appear here after customers submit them."
            }
            actionLabel={productInquiries.length ? "CLEAR FILTERS" : undefined}
            onAction={productInquiries.length ? clearFilters : undefined}
          />
        ) : (
          <div className="admin-inquiry-list">
            {visibleProductInquiries.map((inquiry) => (
              <article key={inquiry.id}>
                <span className="admin-avatar">
                  {inquiry.customerName.charAt(0)}
                </span>
                <div>
                  <h3>{inquiry.customerName}</h3>
                  <p>
                    {inquiry.productName} · Size {inquiry.size} · Qty{" "}
                    {inquiry.quantity}
                  </p>
                </div>
                <time>{formatDateTime(inquiry.date)}</time>
                <span className="admin-badge new">{inquiry.status}</span>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`View inquiry from ${inquiry.customerName}`}
                  onClick={() =>
                    setInquiryDetail({
                      id: inquiry.id,
                      source: "product",
                      name: inquiry.customerName,
                      email: inquiry.email,
                      phone: inquiry.phone,
                      subject: "Product quote request",
                      date: inquiry.date,
                      status: inquiry.status,
                      message:
                        inquiry.message || "No additional message was provided.",
                      product: inquiry.productName,
                      size: inquiry.size,
                      quantity: inquiry.quantity,
                    })
                  }
                >
                  VIEW →
                </button>
              </article>
            ))}
          </div>
        )}
        <Pagination
          currentPage={currentProductInquiryPage}
          totalPages={productInquiryPages}
          onPageChange={setProductInquiryPage}
        />
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">CONTACT & ADMISSION</p>
            <h2>General inquiries</h2>
          </div>
          <span className="admin-count">
            {filteredGeneralInquiries.length} RESULTS
          </span>
        </div>
        {filteredGeneralInquiries.length === 0 ? (
          <EmptyState
            label="NO GENERAL INQUIRIES"
            title={
              generalInquiries.length
                ? "No inquiries match your search."
                : "No contact or admission inquiries yet."
            }
            message={
              generalInquiries.length
                ? "Change the search term or status filter to see more records."
                : "New contact messages and admission applications will appear here."
            }
            actionLabel={generalInquiries.length ? "CLEAR FILTERS" : undefined}
            onAction={generalInquiries.length ? clearFilters : undefined}
          />
        ) : (
          <div className="admin-inquiry-list">
            {visibleGeneralInquiries.map((inquiry) => {
              const isAdmission = inquiry.source === "admission"
              return (
                <article key={inquiry.id}>
                  <span className="admin-avatar">
                    {inquiry.name.charAt(0)}
                  </span>
                  <div>
                    <div className="admin-inquiry-title">
                      <h3>{inquiry.name}</h3>
                      <span
                        className={`admin-inquiry-type ${isAdmission ? "admission" : "contact"}`}
                        title={
                          isAdmission
                            ? "Admission application"
                            : "Contact inquiry"
                        }
                      >
                        {isAdmission ? "ADMISSION" : "CONTACT"}
                      </span>
                    </div>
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
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => setInquiryDetail({ ...inquiry })}
                    title={`Open inquiry from ${inquiry.name}`}
                    aria-label={`Open inquiry from ${inquiry.name}`}
                  >
                    VIEW →
                  </button>
                </article>
              )
            })}
          </div>
        )}
        <Pagination
          currentPage={currentGeneralInquiryPage}
          totalPages={generalInquiryPages}
          onPageChange={setGeneralInquiryPage}
        />
      </section>
    </div>
  )
}
