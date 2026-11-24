import { COURSES } from "@/shared/data/data"
import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const STORAGE_KEY = "aaujar-courses"

export type Course = {
  slug: string
  num: string
  title: string
  tagline: string
  image: string
  heroImage: string
  duration: string
  description: string
  overview: string
  learn: string[]
  curriculum: string[]
  projects: string[]
  skills: string[]
  careers: string[]
  requirements: string
  outcomes: string
  admission: string
  images: string[]
  order: number
}

export const DEFAULT_COURSES: Course[] = COURSES.map((course, index) => ({
  ...course,
  order: index + 1,
}))

const textList = (value: unknown) =>
  Array.isArray(value) ? value.map(String) : []

export function setCachedCourses(courses: Course[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
}

export function getCourses(): Course[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored
      ? JSON.parse(stored)
      : DEMO_DATA_ENABLED
        ? DEFAULT_COURSES
        : []
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_COURSES : []
  }
}

export function fromApiCourse(item: Record<string, unknown>): Course {
  return {
    slug: String(item.slug ?? ""),
    num: String(item.num ?? ""),
    title: String(item.title ?? ""),
    tagline: String(item.tagline ?? ""),
    image: String(item.image ?? ""),
    heroImage: String(item.heroImage ?? ""),
    duration: String(item.duration ?? ""),
    description: String(item.description ?? ""),
    overview: String(item.overview ?? ""),
    learn: textList(item.learn),
    curriculum: textList(item.curriculum),
    projects: textList(item.projects),
    skills: textList(item.skills),
    careers: textList(item.careers),
    requirements: String(item.requirements ?? ""),
    outcomes: String(item.outcomes ?? ""),
    admission: String(item.admission ?? ""),
    images: textList(item.images),
    order: Number(item.order ?? 0),
  }
}

const toApiCourse = (course: Course) => ({
  slug: course.slug,
  num: course.num,
  title: course.title,
  tagline: course.tagline,
  image: course.image,
  heroImage: course.heroImage,
  duration: course.duration,
  description: course.description,
  overview: course.overview,
  learn: course.learn,
  curriculum: course.curriculum,
  projects: course.projects,
  skills: course.skills,
  careers: course.careers,
  requirements: course.requirements,
  outcomes: course.outcomes,
  admission: course.admission,
  images: course.images,
  order: course.order,
})

async function syncCourses(previous: Course[], next: Course[]) {
  const previousSlugs = new Set(previous.map((course) => course.slug))
  const nextSlugs = new Set(next.map((course) => course.slug))

  const saved = await Promise.all(
    next.map(async (course) => {
      if (!previousSlugs.has(course.slug)) {
        const response = await apiPost<Record<string, unknown>>(
          "/admin/courses",
          toApiCourse(course),
        )
        return fromApiCourse(response.data)
      }
      const response = await apiPatch<Record<string, unknown>>(
        `/admin/courses/by-slug/${encodeURIComponent(course.slug)}`,
        toApiCourse(course),
      )
      return fromApiCourse(response.data)
    }),
  )

  await Promise.all(
    previous
      .filter((course) => !nextSlugs.has(course.slug))
      .map((course) =>
        apiDelete(
          `/admin/courses/by-slug/${encodeURIComponent(course.slug)}`,
        ),
      ),
  )

  return saved
}

export function storeCourses(courses: Course[]) {
  const previous = getCourses()
  return syncCourses(previous, courses).then((synced) => {
    setCachedCourses(synced)
    return synced
  })
}
