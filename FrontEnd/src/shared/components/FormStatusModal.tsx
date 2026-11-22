import { useEffect } from "react"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

type FormStatusModalProps = {
  status: "success" | "error"
  title: string
  message: string
  onClose: () => void
  label?: string
  actionLabel?: string
}

export default function FormStatusModal({
  status,
  title,
  message,
  onClose,
  label,
  actionLabel,
}: FormStatusModalProps) {
  const dialogRef = useModalA11y<HTMLDivElement>(onClose)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <div className="public-form-modal-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`public-form-modal ${status}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-status-title"
        aria-describedby="form-status-message"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="public-form-modal-close"
          type="button"
          onClick={onClose}
          title="Close message"
          aria-label="Close message"
        >
          <svg
            width="18"
            height="18"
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
        <span className="public-form-modal-mark" aria-hidden="true">
          {status === "success" ? "✓" : "!"}
        </span>
        <p className="section-label">
          {label ??
            (status === "success"
              ? "SUBMISSION RECEIVED"
              : "SUBMISSION NOT SENT")}
        </p>
        <h2 id="form-status-title">{title}</h2>
        <p id="form-status-message">{message}</p>
        <button
          className="public-form-modal-action"
          type="button"
          onClick={onClose}
        >
          {actionLabel ?? (status === "success" ? "CONTINUE" : "TRY AGAIN")}
        </button>
      </div>
    </div>
  )
}
