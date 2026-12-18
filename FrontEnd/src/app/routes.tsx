import { lazy } from "react"
import { createBrowserRouter, Navigate } from "react-router"
import Root from "@/layouts/Root"
import Home from "@/client/pages/Home"
import { hasSession } from "@/shared/utils/api"

const About = lazy(() => import("@/client/pages/About"))
const Shop = lazy(() => import("@/client/pages/Shop"))
const Courses = lazy(() => import("@/client/pages/Courses"))
const CourseDetail = lazy(() => import("@/client/pages/CourseDetail"))
const StudentWork = lazy(() => import("@/client/pages/StudentWork"))
const ProjectDetail = lazy(() => import("@/client/pages/ProjectDetail"))
const Gallery = lazy(() => import("@/client/pages/Gallery"))
const Journal = lazy(() => import("@/client/pages/Journal"))
const JournalDetail = lazy(() => import("@/client/pages/JournalDetail"))
const Contact = lazy(() => import("@/client/pages/Contact"))
const Admission = lazy(() => import("@/client/pages/Admission"))
const PrivacyPolicy = lazy(() => import("@/client/pages/PrivacyPolicy"))
const Terms = lazy(() => import("@/client/pages/Terms"))
const Admin = lazy(() => import("@/admin/pages/Admin"))
const AdminLogin = lazy(() => import("@/admin/pages/AdminLogin"))
const AdminForgotPassword = lazy(
  () => import("@/admin/pages/AdminForgotPassword"),
)
const AdminResetPassword = lazy(
  () => import("@/admin/pages/AdminResetPassword"),
)

function ProtectedAdmin() {
  return hasSession() ? <Admin /> : <Navigate to="/admin-login" replace />
}

function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--ivory)",
        gap: 24,
      }}
    >
      <p
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "6rem",
          color: "var(--charcoal)",
          lineHeight: 1,
        }}
      >
        404
      </p>
      <p
        style={{
          fontFamily: "'DM Sans', sans-serif",
          color: "var(--muted-brown)",
          fontSize: "0.85rem",
          letterSpacing: "0.15em",
        }}
      >
        PAGE NOT FOUND
      </p>
      <a
        href="/"
        style={{
          fontFamily: "'DM Sans', sans-serif",
          color: "var(--charcoal)",
          fontSize: "0.75rem",
          letterSpacing: "0.15em",
          borderBottom: "1px solid var(--muted-brown)",
          paddingBottom: 2,
        }}
      >
        ← BACK TO HOME
      </a>
    </div>
  )
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "courses", Component: Courses },
      { path: "courses/:slug", Component: CourseDetail },
      { path: "student-work", Component: StudentWork },
      { path: "student-work/:slug", Component: ProjectDetail },
      { path: "shop", Component: Shop },
      { path: "gallery", Component: Gallery },
      { path: "journal", Component: Journal },
      { path: "journal/:slug", Component: JournalDetail },
      { path: "contact", Component: Contact },
      { path: "admission", Component: Admission },
      { path: "privacy", Component: PrivacyPolicy },
      { path: "terms", Component: Terms },
      { path: "admin-login", Component: AdminLogin },
      { path: "admin-forgot-password", Component: AdminForgotPassword },
      { path: "admin-reset-password", Component: AdminResetPassword },
      { path: "admin", Component: ProtectedAdmin },
      { path: "*", Component: NotFound },
    ],
  },
])
