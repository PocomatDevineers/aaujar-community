import {
  createContext,
  useCallback,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react"
import {
  getBusinessSettings,
  type BusinessSettings,
} from "@/shared/data/businessSettings"
import {
  getGalleryCategories,
  getProductCategories,
  mergeCategories,
} from "@/shared/data/categories"
import { getGalleryItems, type GalleryItem } from "@/shared/data/galleryItems"
import { getStoredProducts, type Product } from "@/shared/data/products"
import { getStudentWorks, type StudentWorkGroup } from "@/shared/data/studentWorks"
import { getCourses, type Course } from "@/shared/data/courses"
import { getArticles, type Article } from "@/shared/data/articles"

type SiteDataContextValue = {
  products: Product[]
  setProducts: Dispatch<SetStateAction<Product[]>>
  galleryItems: GalleryItem[]
  setGalleryItems: Dispatch<SetStateAction<GalleryItem[]>>
  studentWorks: StudentWorkGroup[]
  setStudentWorks: Dispatch<SetStateAction<StudentWorkGroup[]>>
  courses: Course[]
  setCourses: Dispatch<SetStateAction<Course[]>>
  articles: Article[]
  setArticles: Dispatch<SetStateAction<Article[]>>
  settings: BusinessSettings
  setSettings: Dispatch<SetStateAction<BusinessSettings>>
  productCategories: string[]
  setProductCategories: Dispatch<SetStateAction<string[]>>
  galleryCategories: string[]
  setGalleryCategories: Dispatch<SetStateAction<string[]>>
  mergeCategories: typeof mergeCategories
  refreshSiteData: () => void
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null)

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts())
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() =>
    getGalleryItems(),
  )
  const [studentWorks, setStudentWorks] = useState<StudentWorkGroup[]>(() =>
    getStudentWorks(),
  )
  const [courses, setCourses] = useState<Course[]>(() => getCourses())
  const [articles, setArticles] = useState<Article[]>(() => getArticles())
  const [settings, setSettings] = useState<BusinessSettings>(() =>
    getBusinessSettings(),
  )
  const [productCategories, setProductCategories] = useState(() =>
    mergeCategories(
      getProductCategories(),
      getStoredProducts().map((product) => product.category),
    ),
  )
  const [galleryCategories, setGalleryCategories] = useState(() =>
    mergeCategories(
      getGalleryCategories(),
      getGalleryItems().map((item) => item.cat),
    ),
  )

  const refreshSiteData = useCallback(() => {
    const nextProducts = getStoredProducts()
    const nextGalleryItems = getGalleryItems()
    setProducts(nextProducts)
    setGalleryItems(nextGalleryItems)
    setStudentWorks(getStudentWorks())
    setCourses(getCourses())
    setArticles(getArticles())
    setSettings(getBusinessSettings())
    setProductCategories(
      mergeCategories(
        getProductCategories(),
        nextProducts.map((product) => product.category),
      ),
    )
    setGalleryCategories(
      mergeCategories(
        getGalleryCategories(),
        nextGalleryItems.map((item) => item.cat),
      ),
    )
  }, [])

  return (
    <SiteDataContext.Provider
      value={{
        products,
        setProducts,
        galleryItems,
        setGalleryItems,
        studentWorks,
        setStudentWorks,
        courses,
        setCourses,
        articles,
        setArticles,
        settings,
        setSettings,
        productCategories,
        setProductCategories,
        galleryCategories,
        setGalleryCategories,
        mergeCategories,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  )
}

export function useSiteData() {
  const context = useContext(SiteDataContext)
  if (!context) {
    throw new Error("useSiteData must be used within a SiteDataProvider")
  }
  return context
}

export type { Article, ArticleSection } from "@/shared/data/articles"
export type { BusinessSettings } from "@/shared/data/businessSettings"
export type { Course } from "@/shared/data/courses"
export type { GalleryItem } from "@/shared/data/galleryItems"
export type { Product } from "@/shared/data/products"
export type { StudentWorkGroup } from "@/shared/data/studentWorks"
