import { useEffect } from "react"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

type ConfirmationModalProps = {
  title: string
  message: string
  confirmLabel?: string
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmationModal({
  title,
  message,
  confirmLabel = "DELETE",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  const dialogRef = useModalA11y<HTMLDivElement>(() => {
    if (!busy) onCancel()
  })

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <div className="admin-confirm-backdrop" onMouseDown={onCancel}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby="admin-confirm-message"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="admin-confirm-mark" aria-hidden="true">
          !
        </span>
        <p className="section-label">CONFIRM DELETION</p>
        <h2 id="admin-confirm-title">{title}</h2>
        <p id="admin-confirm-message">{message}</p>
        <div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            title="Cancel deletion"
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            title={busy ? "Deleting selected item" : "Confirm deletion"}
          >
            {busy ? "DELETING…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
