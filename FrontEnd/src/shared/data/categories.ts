import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const PRODUCT_CATEGORIES_KEY = "aaujar-product-categories"
const GALLERY_CATEGORIES_KEY = "aaujar-gallery-categories"

export const DEFAULT_PRODUCT_CATEGORIES = [
  "READY TO WEAR",
  "EVENING WEAR",
  "FESTIVE WEAR",
  "COUTURE",
  "HERITAGE EDIT",
]

export const DEFAULT_GALLERY_CATEGORIES = [
  "STUDIO",
  "RUNWAY",
  "WORKSHOPS",
  "STUDENT LIFE",
  "FASHION",
  "BEHIND THE SCENES",
]

function getCategories(key: string, defaults: string[]) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as string[] : DEMO_DATA_ENABLED ? defaults : []
  } catch {
    return DEMO_DATA_ENABLED ? defaults : []
  }
}

export function mergeCategories(...groups: string[][]) {
  return [
    ...new Set(
      groups
        .flat()
        .map((category) => category.trim().toUpperCase())
        .filter(Boolean),
    ),
  ]
}

export function getProductCategories() {
  return getCategories(PRODUCT_CATEGORIES_KEY, DEFAULT_PRODUCT_CATEGORIES)
}

export function storeProductCategories(categories: string[]) {
  localStorage.setItem(PRODUCT_CATEGORIES_KEY, JSON.stringify(categories))
}

export function getGalleryCategories() {
  return getCategories(GALLERY_CATEGORIES_KEY, DEFAULT_GALLERY_CATEGORIES)
}

export function storeGalleryCategories(categories: string[]) {
  localStorage.setItem(GALLERY_CATEGORIES_KEY, JSON.stringify(categories))
}
