import { useEffect, useRef } from "react"

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"

export function useModalA11y<T extends HTMLElement>(
  onClose: () => void,
  open = true,
) {
  const dialogRef = useRef<T | null>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    const target =
      dialog?.querySelector<HTMLElement>("[data-autofocus], " + FOCUSABLE) ??
      dialog
    target?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dialog?.contains(document.activeElement)) {
        event.stopImmediatePropagation()
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== "Tab" || !dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      previousFocus?.focus()
    }
  }, [open])

  return dialogRef
}
