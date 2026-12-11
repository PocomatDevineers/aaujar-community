import { useEffect } from "react"
import { RouterProvider } from "react-router"
import { router } from "@/app/routes"
import { SiteDataProvider, useSiteData } from "@/shared/context/SiteDataContext"
import { SyncStatusProvider, useSyncStatus } from "@/shared/context/SyncStatusContext"
import { syncFromApi } from "@/shared/utils/sync"

export default function App() {
  return (
    <SyncStatusProvider>
      <SiteDataProvider>
        <SiteSync />
        <RouterProvider router={router} />
      </SiteDataProvider>
    </SyncStatusProvider>
  )
}

function SiteSync() {
  // ...
  const { setResult } = useSyncStatus()
  const { refreshSiteData } = useSiteData()

  useEffect(() => {
    let cancelled = false
    void syncFromApi((ok) => {
      if (cancelled) return
      setResult(ok)
      if (ok) refreshSiteData()
    })
    return () => {
      cancelled = true
    }
  }, [setResult, refreshSiteData])

  return null
}
