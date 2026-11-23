import { useEffect, useState } from "react"
import { RouterProvider } from "react-router"
import { router } from "@/app/routes"
import { AdminProvider } from "@/admin/context/AdminContext"
import { SiteDataProvider } from "@/shared/context/SiteDataContext"
import { SyncStatusProvider, useSyncStatus } from "@/shared/context/SyncStatusContext"
import { syncFromApi } from "@/shared/utils/sync"

export default function App() {
  return (
    <SyncStatusProvider>
      <AppContent />
    </SyncStatusProvider>
  )
}

function AppContent() {
  const { setResult } = useSyncStatus()
  const [version, setVersion] = useState(0)

  useEffect(() => {
    void syncFromApi(setResult).finally(() => setVersion((current) => current + 1))
  }, [setResult])

  return (
    <SiteDataProvider key={`site-${version}`}>
      <AdminProvider key={`admin-${version}`}>
        <RouterProvider router={router} key={version} />
      </AdminProvider>
    </SiteDataProvider>
  )
}
