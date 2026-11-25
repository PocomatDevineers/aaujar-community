import { apiGet } from "@/shared/utils/api"
import { markCacheSaved } from "@/shared/utils/cacheStatus"
import { fromApiProduct, setCachedProducts } from "@/shared/data/products"
import {
  fromApiGalleryItem,
  setCachedGalleryItems,
} from "@/shared/data/galleryItems"
import {
  fromApiStudentWork,
  setCachedStudentWorks,
} from "@/shared/data/studentWorks"
import {
  fromApiBusinessSettings,
  setCachedBusinessSettings,
} from "@/shared/data/businessSettings"
import { fromApiStaff } from "@/shared/data/staff"
import { fromApiProductInquiry } from "@/shared/data/inquiries"
import { fromApiGeneralInquiry } from "@/shared/data/generalInquiries"
import { fromApiSubscriber } from "@/shared/data/subscribers"

type ListResponse = { items: Record<string, unknown>[] }

const LEGACY_ADMIN_CACHE_KEYS = [
  "aaujar-admin-staff",
  "aaujar-product-inquiries",
  "aaujar-general-inquiries",
  "aaujar-subscribers",
]

function clearLegacyAdminCache() {
  for (const key of LEGACY_ADMIN_CACHE_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {}
  }
}

export async function syncFromApi(onResult?: (ok: boolean) => void) {
  clearLegacyAdminCache()
  let synced = false
  try {
    const [products, gallery, works, settings] = await Promise.all([
      apiGet<ListResponse>("/api/products?limit=100"),
      apiGet<Record<string, unknown>[]>("/api/gallery"),
      apiGet<Record<string, unknown>[]>("/api/student-works"),
      apiGet<Record<string, unknown> | null>("/api/settings"),
    ])

    setCachedProducts(products.data.items.map(fromApiProduct))
    setCachedGalleryItems(gallery.data.map(fromApiGalleryItem))
    setCachedStudentWorks(works.data.map(fromApiStudentWork))
    setCachedBusinessSettings(fromApiBusinessSettings(settings.data))
    markCacheSaved()
    synced = true
  } catch (error) {
    console.info(
      "Using cached content:",
      error instanceof Error ? error.message : error,
    )
  }

  onResult?.(synced)
}

export async function fetchAdminData() {
  const [staff, productInquiries, generalInquiries, subscribers] =
    await Promise.all([
      apiGet<Record<string, unknown>[]>("/admin/staff"),
      apiGet<Record<string, unknown>[]>("/admin/product-inquiries"),
      apiGet<Record<string, unknown>[]>("/admin/general-inquiries"),
      apiGet<Record<string, unknown>[]>("/admin/subscribers"),
    ])

  return {
    staff: staff.data.map(fromApiStaff),
    productInquiries: productInquiries.data.map(fromApiProductInquiry),
    generalInquiries: generalInquiries.data.map(fromApiGeneralInquiry),
    subscribers: subscribers.data.map(fromApiSubscriber),
  }
}
