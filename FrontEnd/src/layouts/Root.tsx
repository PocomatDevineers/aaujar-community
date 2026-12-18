import { Outlet, useLocation } from "react-router"
import { Suspense, useEffect, useState } from "react"
import Nav from "@/client/components/Nav"
import Footer from "@/client/components/Footer"
import OrganisationsAndContributor from "@/client/components/OrganisationsAndContributor"
import PageLoader from "@/shared/components/PageLoader"
import DataStatusBanner from "@/shared/components/DataStatusBanner"
import CookieConsent from "@/shared/components/CookieConsent"
import { useRouteMeta } from "@/shared/hooks/useRouteMeta"

export default function Root() {
  const { pathname } = useLocation()
  useRouteMeta()
  const [customerTheme, setCustomerTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("aaujar-customer-theme") === "dark" ? "dark" : "light",
  )
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [pathname])

  const toggleCustomerTheme = () => {
    const next = customerTheme === "light" ? "dark" : "light"
    localStorage.setItem("aaujar-customer-theme", next)
    setCustomerTheme(next)
  }

  if (pathname.startsWith("/admin")) {
    return (
      <>
        <DataStatusBanner />
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </>
    )
  }

  return (
    <div
      className={
        customerTheme === "dark"
          ? "customer-site customer-dark"
          : "customer-site"
      }
      style={{ minHeight: "100vh", background: "var(--ivory)" }}
    >
      <DataStatusBanner />
      <Nav theme={customerTheme} onToggleTheme={toggleCustomerTheme} />
      <main>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <OrganisationsAndContributor />
      <Footer />
      <CookieConsent />
    </div>
  )
}
