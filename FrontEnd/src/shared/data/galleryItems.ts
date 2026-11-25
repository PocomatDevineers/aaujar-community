import { I } from "@/shared/data/data"
import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { setCachedList } from "@/shared/utils/cacheLimit"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const STORAGE_KEY = "aaujar-gallery-items"

export type GalleryItem = {
  id: string
  src: string
  cat: string
  title: string
  w: number
  h: number
  productId?: string
}

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "1",
    src: I.runway1,
    cat: "RUNWAY",
    title: "Annual Showcase 2026",
    w: 2,
    h: 2,
    productId: "3",
  },
  {
    id: "2",
    src: I.sketch,
    cat: "WORKSHOPS",
    title: "Illustration Workshop",
    w: 1,
    h: 1,
  },
  {
    id: "3",
    src: I.fabric1,
    cat: "BEHIND THE SCENES",
    title: "Fabric Selection",
    w: 1,
    h: 1,
  },
  {
    id: "4",
    src: I.modelGreen,
    cat: "FASHION",
    title: "Student Collection",
    w: 1,
    h: 2,
    productId: "5",
  },
  {
    id: "5",
    src: I.sewingAtlr,
    cat: "STUDIO",
    title: "The Studio",
    w: 2,
    h: 1,
  },
  {
    id: "6",
    src: I.lace,
    cat: "WORKSHOPS",
    title: "Embroidery Study",
    w: 1,
    h: 1,
  },
  {
    id: "7",
    src: I.modelBlack,
    cat: "FASHION",
    title: "Monochrome",
    w: 1,
    h: 2,
    productId: "2",
  },
  {
    id: "8",
    src: I.runway3,
    cat: "RUNWAY",
    title: "Threads of Nepal",
    w: 1,
    h: 1,
  },
  {
    id: "9",
    src: I.designers1,
    cat: "STUDIO",
    title: "Design Workshop",
    w: 2,
    h: 1,
  },
  {
    id: "10",
    src: I.sketchFull,
    cat: "STUDENT LIFE",
    title: "Portfolio Day",
    w: 1,
    h: 1,
  },
  {
    id: "11",
    src: I.couturMaroon,
    cat: "FASHION",
    title: "Couture Evening",
    w: 1,
    h: 2,
    productId: "4",
  },
  {
    id: "12",
    src: I.pattern,
    cat: "WORKSHOPS",
    title: "Pattern Making",
    w: 1,
    h: 1,
  },
  {
    id: "13",
    src: I.sewing,
    cat: "STUDIO",
    title: "At the Machine",
    w: 1,
    h: 1,
  },
  {
    id: "14",
    src: I.runway2,
    cat: "RUNWAY",
    title: "Group Finale",
    w: 2,
    h: 1,
  },
  {
    id: "15",
    src: I.modelRed,
    cat: "FASHION",
    title: "Colour Study",
    w: 1,
    h: 2,
    productId: "6",
  },
  {
    id: "16",
    src: I.fabric2,
    cat: "BEHIND THE SCENES",
    title: "Textile Archive",
    w: 1,
    h: 1,
  },
  {
    id: "17",
    src: I.couturDisp,
    cat: "FASHION",
    title: "Couture Display",
    w: 1,
    h: 1,
  },
  {
    id: "18",
    src: I.student1,
    cat: "STUDENT LIFE",
    title: "Studio Life",
    w: 1,
    h: 1,
  },
  {
    id: "19",
    src: I.designers2,
    cat: "STUDIO",
    title: "Collaboration",
    w: 2,
    h: 1,
  },
  {
    id: "20",
    src: I.pinning,
    cat: "BEHIND THE SCENES",
    title: "The Details",
    w: 1,
    h: 1,
  },
  {
    id: "21",
    src: I.modelWD,
    cat: "FASHION",
    title: "Editorial Shoot",
    w: 1,
    h: 2,
  },
  {
    id: "22",
    src: I.heritage,
    cat: "STUDENT LIFE",
    title: "Inspiration Tour",
    w: 2,
    h: 1,
  },
]

export function setCachedGalleryItems(items: GalleryItem[]) {
  setCachedList(STORAGE_KEY, items)
}

export function getGalleryItems(): GalleryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : DEMO_DATA_ENABLED ? DEFAULT_GALLERY_ITEMS : []
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_GALLERY_ITEMS : []
  }
}

export function fromApiGalleryItem(item: Record<string, unknown>): GalleryItem {
  return {
    id: String(item._id),
    src: String(item.src ?? ""),
    cat: String(item.cat ?? ""),
    title: String(item.title ?? ""),
    w: Number(item.w ?? 1),
    h: Number(item.h ?? 1),
    productId: item.productId ? String(item.productId) : undefined,
  }
}

const toApiGalleryItem = (item: GalleryItem) => ({
  src: item.src,
  cat: item.cat,
  title: item.title,
  w: item.w,
  h: item.h,
  productId: item.productId || "",
  order: 0,
})

const isApiId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id)

async function syncGallery(previous: GalleryItem[], next: GalleryItem[]) {
  const previousIds = new Set(previous.map((item) => item.id))
  const nextIds = new Set(next.map((item) => item.id))

  const saved = await Promise.all(
    next.map(async (item) => {
      if (!isApiId(item.id) || !previousIds.has(item.id)) {
        const response = await apiPost<Record<string, unknown>>(
          "/admin/gallery",
          toApiGalleryItem(item),
        )
        return fromApiGalleryItem(response.data)
      }
      if (isApiId(item.id) && previousIds.has(item.id)) {
        const response = await apiPatch<Record<string, unknown>>(
          `/admin/gallery/${item.id}`,
          toApiGalleryItem(item),
        )
        return fromApiGalleryItem(response.data)
      }
      return item
    }),
  )

  await Promise.all(
    previous
      .filter((item) => isApiId(item.id) && !nextIds.has(item.id))
      .map((item) => apiDelete(`/admin/gallery/${item.id}`)),
  )

  return saved
}

export function storeGalleryItems(items: GalleryItem[]) {
  const previous = getGalleryItems()
  return syncGallery(previous, items).then((synced) => {
    setCachedGalleryItems(synced)
    return synced
  })
}
