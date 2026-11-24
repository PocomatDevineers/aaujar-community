import { apiGet, getToken } from "@/shared/utils/api"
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
import { fromApiCourse, setCachedCourses } from "@/shared/data/courses"
import { fromApiArticle, setCachedArticles } from "@/shared/data/articles"
import {
  fromApiBusinessSettings,
  setCachedBusinessSettings,
} from "@/shared/data/businessSettings"
import { fromApiStaff, setCachedStaff } from "@/shared/data/staff"
import {
  fromApiProductInquiry,
  setCachedProductInquiries,
} from "@/shared/data/inquiries"
import {
  fromApiGeneralInquiry,
  setCachedGeneralInquiries,
} from "@/shared/data/generalInquiries"
import {
  fromApiSubscriber,
  setCachedSubscribers,
} from "@/shared/data/subscribers"

type ListResponse = { items: Record<string, unknown>[] }

export async function syncFromApi(onResult?: (ok: boolean) => void) {
  let synced = false
  try {
    const [products, gallery, works, courses, articles, settings] =
      await Promise.all([
        apiGet<ListResponse>("/api/products?limit=100"),
        apiGet<Record<string, unknown>[]>("/api/gallery"),
        apiGet<Record<string, unknown>[]>("/api/student-works"),
        apiGet<Record<string, unknown>[]>("/api/courses"),
        apiGet<Record<string, unknown>[]>("/api/articles"),
        apiGet<Record<string, unknown> | null>("/api/settings"),
      ])

    setCachedProducts(products.data.items.map(fromApiProduct))
    setCachedGalleryItems(gallery.data.map(fromApiGalleryItem))
    setCachedStudentWorks(works.data.map(fromApiStudentWork))
    setCachedCourses(courses.data.map(fromApiCourse))
    setCachedArticles(articles.data.map(fromApiArticle))
    setCachedBusinessSettings(fromApiBusinessSettings(settings.data))
    markCacheSaved()
    synced = true
  } catch (error) {
    console.info(
      "Using cached content:",
      error instanceof Error ? error.message : error,
    )
  }

  if (!getToken()) {
    onResult?.(synced)
    return
  }

  try {
    const [staff, productInquiries, generalInquiries, subscribers] =
      await Promise.all([
        apiGet<Record<string, unknown>[]>("/admin/staff"),
        apiGet<Record<string, unknown>[]>("/admin/product-inquiries"),
        apiGet<Record<string, unknown>[]>("/admin/general-inquiries"),
        apiGet<Record<string, unknown>[]>("/admin/subscribers"),
      ])

    setCachedStaff(staff.data.map(fromApiStaff))
    setCachedProductInquiries(productInquiries.data.map(fromApiProductInquiry))
    setCachedGeneralInquiries(generalInquiries.data.map(fromApiGeneralInquiry))
    setCachedSubscribers(subscribers.data.map(fromApiSubscriber))
  } catch (error) {
    console.info(
      "Using cached admin data:",
      error instanceof Error ? error.message : error,
    )
  }

  onResult?.(synced)
}
