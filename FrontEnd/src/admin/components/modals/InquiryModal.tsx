import InlineStatus from "@/shared/components/InlineStatus"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"
import { formatDateTime } from "@/shared/utils/date"

export default function InquiryModal() {
  const {
    inquiryDetail,
    setInquiryDetail,
    changeInquiryStatus,
    setPendingDeletion,
    deleteInquiry,
    busyAction,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setInquiryDetail(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(inquiryDetail))
  const changingStatus = busyAction === "changeInquiryStatus"
  const deleting = busyAction === "deleteInquiry"
  const busy = changingStatus || deleting

  if (!inquiryDetail) return null
  const isProduct = inquiryDetail.source === "product"

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-inquiry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-inquiry-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">
              {isProduct
                ? "PRODUCT QUOTE"
                : inquiryDetail.source === "admission"
                  ? "ADMISSION APPLICATION"
                  : "CONTACT INQUIRY"}
            </p>
            <h2 id="admin-inquiry-modal-title">{inquiryDetail.name}</h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close inquiry details"
            aria-label="Close inquiry details"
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
        <div className="admin-inquiry-details">
          <div className="full admin-status-control">
            <span>INQUIRY STATUS</span>
            <select
              value={inquiryDetail.status}
              disabled={busy}
              title="Change inquiry status"
              onChange={(event) =>
                changeInquiryStatus(
                  event.target.value as "New" | "Reviewed" | "Completed" | "Cancelled",
                )
              }
            >
              <option value="New">New</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <span>FULL NAME</span>
            <p>{inquiryDetail.name}</p>
          </div>
          <div>
            <span>RECEIVED</span>
            <p>{formatDateTime(inquiryDetail.date)}</p>
          </div>
          <div>
            <span>EMAIL</span>
            <a href={`mailto:${inquiryDetail.email}`}>{inquiryDetail.email}</a>
          </div>
          <div>
            <span>PHONE</span>
            <a href={`tel:${inquiryDetail.phone}`}>{inquiryDetail.phone}</a>
          </div>
          <div className="full">
            <span>SUBJECT</span>
            <p>{inquiryDetail.subject}</p>
          </div>
          {!isProduct && (
            <div className="full">
              <span>COURSE OF INTEREST</span>
              <p>{inquiryDetail.course || "Not provided"}</p>
            </div>
          )}
          {!isProduct && (
            <div className="full">
              <span>EDUCATIONAL BACKGROUND</span>
              <p>{inquiryDetail.educationalBackground || "Not provided"}</p>
            </div>
          )}
          {!isProduct && (
            <div className="full">
              <span>PORTFOLIO LINK (OPTIONAL)</span>
              {inquiryDetail.portfolio ? (
                <a
                  href={inquiryDetail.portfolio}
                  target="_blank"
                  rel="noreferrer"
                >
                  {inquiryDetail.portfolio}
                </a>
              ) : (
                <p>Not provided</p>
              )}
            </div>
          )}
          {inquiryDetail.motivation && (
            <div className="full message">
              <span>WHY DO YOU WANT TO STUDY FASHION?</span>
              <p>{inquiryDetail.motivation}</p>
            </div>
          )}
          {inquiryDetail.product && (
            <div className="full">
              <span>PRODUCT</span>
              <p>{inquiryDetail.product}</p>
            </div>
          )}
          {inquiryDetail.size && (
            <div>
              <span>SIZE</span>
              <p>{inquiryDetail.size}</p>
            </div>
          )}
          {inquiryDetail.quantity !== undefined && (
            <div>
              <span>QUANTITY</span>
              <p>{inquiryDetail.quantity}</p>
            </div>
          )}
          <div className="full message">
            <span>CUSTOMER MESSAGE</span>
            <p>{inquiryDetail.message}</p>
          </div>
        </div>
        {changingStatus && (
          <InlineStatus message="UPDATING STATUS…" status="busy" />
        )}
        {deleting && <InlineStatus message="DELETING…" status="busy" />}
        <div className="admin-modal-actions">
          <button
            type="button"
            className="admin-danger-action"
            disabled={busy}
            title="Delete inquiry"
            onClick={() =>
              setPendingDeletion({
                title: `Delete inquiry from ${inquiryDetail.name}?`,
                message:
                  "This inquiry and its customer details will be permanently removed.",
                onConfirm: () => deleteInquiry(inquiryDetail),
              })
            }
          >
            DELETE INQUIRY
          </button>
          <button type="button" onClick={close} disabled={busy}>
            CLOSE
          </button>
          <a
            href={`mailto:${inquiryDetail.email}?subject=${encodeURIComponent(`Re: ${inquiryDetail.subject}`)}`}
            title="Reply by email"
          >
            REPLY BY EMAIL →
          </a>
        </div>
      </div>
    </div>
  )
}
