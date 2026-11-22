import { useEffect, useState } from "react"
import { RouterProvider } from "react-router"
import { router } from "@/app/routes"
import { AdminProvider } from "@/admin/context/AdminContext"
import { SiteDataProvider } from "@/shared/context/SiteDataContext"
import { syncFromApi } from "@/shared/utils/sync"

export default function App() {
  const [version, setVersion] = useState(0)

  useEffect(() => {
    void syncFromApi().finally(() => setVersion((current) => current + 1))
  }, [])

  return (
    <SiteDataProvider key={`site-${version}`}>
      <AdminProvider key={`admin-${version}`}>
        <RouterProvider router={router} key={version} />
      </AdminProvider>
    </SiteDataProvider>
  )
}
