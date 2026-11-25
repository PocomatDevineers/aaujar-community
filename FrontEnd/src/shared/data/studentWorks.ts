import { PROJECTS } from "@/shared/data/data"
import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { setCachedList } from "@/shared/utils/cacheLimit"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const STORAGE_KEY = "aaujar-student-work-groups"

export type StudentWorkGroup = {
  slug: string
  num: string
  title: string
  student: string
  course: string
  category: string
  image: string
  heroImage: string
  concept: string
  inspiration: string
  images: string[]
}

export const DEFAULT_STUDENT_WORKS: StudentWorkGroup[] = PROJECTS

export function setCachedStudentWorks(groups: StudentWorkGroup[]) {
  setCachedList(STORAGE_KEY, groups)
}

export function getStudentWorks(): StudentWorkGroup[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : DEMO_DATA_ENABLED ? DEFAULT_STUDENT_WORKS : []
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_STUDENT_WORKS : []
  }
}

export function fromApiStudentWork(
  item: Record<string, unknown>,
): StudentWorkGroup {
  return {
    slug: String(item.slug ?? ""),
    num: String(item.num ?? ""),
    title: String(item.title ?? ""),
    student: String(item.student ?? ""),
    course: String(item.course ?? ""),
    category: String(item.category ?? ""),
    image: String(item.image ?? ""),
    heroImage: String(item.heroImage ?? ""),
    concept: String(item.concept ?? ""),
    inspiration: String(item.inspiration ?? ""),
    images: Array.isArray(item.images) ? item.images.map(String) : [],
  }
}

const toApiStudentWork = (group: StudentWorkGroup) => ({
  slug: group.slug,
  num: group.num,
  title: group.title,
  student: group.student,
  course: group.course,
  category: group.category,
  image: group.image,
  heroImage: group.heroImage,
  concept: group.concept,
  inspiration: group.inspiration,
  images: group.images,
})

async function syncStudentWorks(
  previous: StudentWorkGroup[],
  next: StudentWorkGroup[],
) {
  const previousSlugs = new Set(previous.map((group) => group.slug))
  const nextSlugs = new Set(next.map((group) => group.slug))

  const saved = await Promise.all(
    next.map(async (group) => {
      if (!previousSlugs.has(group.slug)) {
        const response = await apiPost<Record<string, unknown>>(
          "/admin/student-works",
          toApiStudentWork(group),
        )
        return fromApiStudentWork(response.data)
      }
      const response = await apiPatch<Record<string, unknown>>(
        `/admin/student-works/by-slug/${encodeURIComponent(group.slug)}`,
        toApiStudentWork(group),
      )
      return fromApiStudentWork(response.data)
    }),
  )

  await Promise.all(
    previous
      .filter((group) => !nextSlugs.has(group.slug))
      .map((group) =>
        apiDelete(
          `/admin/student-works/by-slug/${encodeURIComponent(group.slug)}`,
        ),
      ),
  )

  return saved
}

export function storeStudentWorks(groups: StudentWorkGroup[]) {
  const previous = getStudentWorks()
  return syncStudentWorks(previous, groups).then((synced) => {
    setCachedStudentWorks(synced)
    return synced
  })
}
