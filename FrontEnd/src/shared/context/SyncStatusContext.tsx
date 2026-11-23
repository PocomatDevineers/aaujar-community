import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"
import { getCacheSavedAt } from "@/shared/utils/cacheStatus"

export type SyncStatus = "syncing" | "live" | "stale" | "empty"

type SyncStatusValue = {
  status: SyncStatus
  savedAt: string | null
  setResult: (ok: boolean) => void
}

const SyncStatusContext = createContext<SyncStatusValue | null>(null)

export function SyncStatusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => {
    const savedAt = getCacheSavedAt()
    return { status: (savedAt ? "stale" : "syncing") as SyncStatus, savedAt }
  })

  const setResult = useCallback((ok: boolean) => {
    const savedAt = getCacheSavedAt()
    setState({
      status: ok ? "live" : savedAt ? "stale" : "empty",
      savedAt,
    })
  }, [])

  return (
    <SyncStatusContext.Provider value={{ ...state, setResult }}>
      {children}
    </SyncStatusContext.Provider>
  )
}

export function useSyncStatus() {
  const context = useContext(SyncStatusContext)
  if (!context) {
    throw new Error("useSyncStatus must be used within a SyncStatusProvider")
  }
  return context
}
