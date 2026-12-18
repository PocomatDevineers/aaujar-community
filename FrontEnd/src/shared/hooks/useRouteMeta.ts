
import { useEffect, useMemo, useRef } from "react"
import { useLocation } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { ARTICLES, COURSES } from "@/shared/data/data"
import type { StudentWorkGroup } from "@/shared/data/studentWorks"

type PageMeta = {
  title: string
  description: string
}

type RouteMeta = PageMeta & {
  robotsNoIndex: boolean
}

const SITE_NAME = "AAUJAR BY AJITA"

const SITE_TITLE =
  "AAUJAR BY AJITA | Premium Fashion Design Academy in Pokhara, Nepal"

const SITE_DESCRIPTION =
  "AAUJAR BY AJITA is a premium fashion design academy in Pokhara, Nepal, offering hands-on courses in design, pattern making, couture and portfolio building."

const PUBLIC_META: Record<string, PageMeta> = {
  "/": {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  "/about": {
    title: `About | ${SITE_NAME}`,
    description: `Learn about ${SITE_NAME}, a Pokhara fashion design academy where technical craft, Nepali heritage and contemporary creativity meet.`,
  },
  "/courses": {
    title: `Courses | ${SITE_NAME}`,
    description: `Explore fashion design courses at ${SITE_NAME} in Pokhara, Nepal, from basic design and advanced construction to couture.`,
  },
  "/student-work": {
    title: `Student Work | ${SITE_NAME}`,
    description: `Browse original student collections, garment projects and textile experiments from ${SITE_NAME} in Pokhara, Nepal.`,
  },
  "/shop": {
    title: `Shop | ${SITE_NAME}`,
    description: `Shop fashion pieces, accessories and studio finds from ${SITE_NAME}, a premium fashion design academy in Pokhara, Nepal.`,
  },
  "/gallery": {
    title: `Gallery | ${SITE_NAME}`,
    description: `View the ${SITE_NAME} gallery: studio work, runway looks, student projects and fashion details from Pokhara, Nepal.`,
  },
  "/journal": {
    title: `Journal | ${SITE_NAME}`,
    description: `Read design notes, craft stories and perspectives on Nepali fashion from the ${SITE_NAME} journal in Pokhara.`,
  },
  "/contact": {
    title: `Contact | ${SITE_NAME}`,
    description: `Contact ${SITE_NAME} in Pokhara, Nepal to ask about courses, admissions, collaborations or studio visits.`,
  },
  "/admission": {
    title: `Admission | ${SITE_NAME}`,
    description: `Find admissions information for ${SITE_NAME} in Pokhara, Nepal, including course intake details and how to apply.`,
  },
  "/privacy": {
    title: `Privacy Policy | ${SITE_NAME}`,
    description: `Read how ${SITE_NAME} collects, uses, protects, and manages information submitted through this website.`,
  },
  "/terms": {
    title: `Terms & Conditions | ${SITE_NAME}`,
    description: `Read the terms for using the ${SITE_NAME} website, including course, product inquiry, and content information.`,
  },
}

const ADMIN_META: Record<string, PageMeta> = {
  "/admin": {
    title: `Admin | ${SITE_NAME}`,
    description: `Private administration area for ${SITE_NAME}.`,
  },
  "/admin-login": {
    title: `Login | ${SITE_NAME}`,
    description: `Staff sign-in for the ${SITE_NAME} administration area.`,
  },
  "/admin-forgot-password": {
    title: `Forgot Password | ${SITE_NAME}`,
    description: `Request a password reset link for the ${SITE_NAME} administration area.`,
  },
  "/admin-reset-password": {
    title: `Reset Password | ${SITE_NAME}`,
    description: `Set a new password for the ${SITE_NAME} administration area.`,
  },
}

const NOT_FOUND_META: PageMeta = {
  title: `Page Not Found | ${SITE_NAME}`,
  description: `Explore ${SITE_NAME}, a premium fashion design academy in Pokhara, Nepal.`,
}

function normalizePath(pathname: string) {
  if (!pathname || pathname === "/") return "/"
  return pathname.replace(/\/+$/, "") || "/"
}

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

function resolveMeta(
  pathname: string,
  studentWorks: StudentWorkGroup[],
): RouteMeta {
  const path = normalizePath(pathname)
  const segments = path.split("/").filter(Boolean)
  const firstSegment = segments[0] ?? ""

  // Admin routes
  if (firstSegment === "admin" || firstSegment.startsWith("admin-")) {
    return {
      ...(ADMIN_META[path] ?? ADMIN_META["/admin"]),
      robotsNoIndex: true,
    }
  }

  // Dynamic course pages
  if (segments[0] === "courses" && segments.length > 1) {
    const course = COURSES.find(
      (item) => item.slug === decodeSlug(segments[1]),
    )

    return {
      ...(course
        ? {
            title: `${course.title} | ${SITE_NAME}`,
            description: course.description,
          }
        : PUBLIC_META["/courses"]),
      robotsNoIndex: false,
    }
  }

  // Dynamic student work pages
  if (segments[0] === "student-work" && segments.length > 1) {
    const work = studentWorks.find(
      (item) => item.slug === decodeSlug(segments[1]),
    )

    return {
      ...(work
        ? {
            title: `${work.title}${work.student ? ` by ${work.student}` : ""} | ${SITE_NAME}`,
            description:
              work.concept ||
              `Explore ${work.title}, a student project at ${SITE_NAME} in Pokhara, Nepal.`,
          }
        : PUBLIC_META["/student-work"]),
      robotsNoIndex: false,
    }
  }

  // Dynamic journal pages
  if (segments[0] === "journal" && segments.length > 1) {
    const article = ARTICLES.find(
      (item) => item.slug === decodeSlug(segments[1]),
    )

    return {
      ...(article
        ? {
            title: `${article.title} | ${SITE_NAME}`,
            description: article.excerpt,
          }
        : PUBLIC_META["/journal"]),
      robotsNoIndex: false,
    }
  }

  // Static pages and unknown routes
  return {
    ...(PUBLIC_META[path] ?? NOT_FOUND_META),
    robotsNoIndex: false,
  }
}

function setMeta(
  attribute: "name" | "property",
  key: string,
  content: string,
) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  )

  if (!element) {
    element = document.createElement("meta")
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute("content", content)
}

function setCanonical(pathname: string) {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )

  if (!link) {
    link = document.createElement("link")
    link.rel = "canonical"
    document.head.appendChild(link)
  }

  // Vite environment variable with browser-origin fallback
  const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin

  link.href = new URL(normalizePath(pathname), siteUrl).toString()
}

export function useRouteMeta() {
  const { pathname } = useLocation()
  const { studentWorks } = useSiteData()

  const meta = useMemo(
    () => resolveMeta(pathname, studentWorks),
    [pathname, studentWorks],
  )

  const initialRobots = useRef<Map<HTMLMetaElement, string> | null>(null)

  useEffect(() => {
    // Basic SEO metadata
    document.title = meta.title

    setMeta("name", "description", meta.description)
    setMeta("property", "og:title", meta.title)
    setMeta("property", "og:description", meta.description)

    setCanonical(pathname)

    // Capture original robots tags before modifying them
    const robotsMetas = Array.from(
      document.head.querySelectorAll<HTMLMetaElement>(
        'meta[name="robots"]',
      ),
    )

    if (initialRobots.current === null) {
      initialRobots.current = new Map(
        robotsMetas.map((element) => [
          element,
          element.getAttribute("content") ?? "",
        ]),
      )
    }

    const generatedRobots = document.head.querySelector<HTMLMetaElement>(
      'meta[name="robots"][data-route-meta="true"]',
    )

    const initialRobotsMeta = robotsMetas.find(
      (element) => element !== generatedRobots,
    )

    // Admin routes: noindex, nofollow
    if (meta.robotsNoIndex) {
      if (initialRobotsMeta) {
        generatedRobots?.remove()
        initialRobotsMeta.setAttribute("content", "noindex, nofollow")
      } else {
        const target = generatedRobots ?? document.createElement("meta")

        if (!generatedRobots) {
          target.setAttribute("name", "robots")
          target.setAttribute("data-route-meta", "true")
          document.head.appendChild(target)
        }

        target.setAttribute("content", "noindex, nofollow")
      }
    } else {
      // Restore original robots metadata on public routes
      generatedRobots?.remove()

      initialRobots.current.forEach((content, element) => {
        if (element.isConnected) {
          element.setAttribute("content", content)
        }
      })
    }
  }, [meta, pathname])
}
