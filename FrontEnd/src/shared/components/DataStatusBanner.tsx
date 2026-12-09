import { useSyncStatus } from "@/shared/context/SyncStatusContext"
import { formatDateTime } from "@/shared/utils/date"

function formatSavedAt(savedAt: string | null) {
  if (!savedAt) return "earlier"
  const date = new Date(savedAt)
  if (Number.isNaN(date.getTime())) return "earlier"
  return formatDateTime(date)
}

export default function DataStatusBanner() {
  const { status, savedAt } = useSyncStatus()

  if (status === "live" || status === "syncing") return null

  const stale = status === "stale"
  return (
    <div
      className="data-status-banner"
      role={stale ? "status" : "alert"}
      aria-live="polite"
    >
      {stale
        ? `Showing saved content from ${formatSavedAt(savedAt)}. Live updates are unavailable right now.`
        : "Live content is unavailable right now. Please try again later."}
    </div>
  )
}
