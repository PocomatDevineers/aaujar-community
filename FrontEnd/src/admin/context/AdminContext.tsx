import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ChangeEvent,
  type Dispatch,
  type FormEvent,
  type ReactNode,
  type SetStateAction,
  useRef,
} from "react"
import {
  apiGet,
  apiPatch,
  clearSession,
  getSessionUser,
  hasSession,
  isAuthError,
  SESSION_CHANGE_EVENT,
  setSessionUser,
  type AdminSessionUser,
  uploadImage,
} from "@/shared/utils/api"
import { formatDateTime } from "@/shared/utils/date"
import { I } from "@/shared/data/data"
import { storeProducts, type Product } from "@/shared/data/products"
import {
  storeBusinessSettings,
  type BusinessSettings,
} from "@/shared/data/businessSettings"
import {
  storeGalleryItems,
  type GalleryItem,
} from "@/shared/data/galleryItems"
import {
  deleteProductInquiry,
  updateProductInquiryStatus,
  type ProductInquiry,
} from "@/shared/data/inquiries"
import {
  storeStudentWorks,
  type StudentWorkGroup,
} from "@/shared/data/studentWorks"
import {
  createStaffRecord,
  deleteStaffRecord,
  updateStaffRecord,
  type StaffDraft,
  type StaffMember,
} from "@/shared/data/staff"
import {
  storeGalleryCategories,
  storeProductCategories,
} from "@/shared/data/categories"
import {
  deleteGeneralInquiry,
  updateGeneralInquiryStatus,
  type GeneralInquiry,
} from "@/shared/data/generalInquiries"
import {
  deleteSubscriber,
  sendDigestNow,
  updateSubscriberStatus,
  type Subscriber,
} from "@/shared/data/subscribers"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { fetchAdminData } from "@/shared/utils/sync"

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

const resolveImageValue = async (file: File) => {
  try {
    return await uploadImage(file)
  } catch {
    return readFileAsDataUrl(file)
  }
}

export type AdminView =
  | "overview"
  | "products"
  | "gallery"
  | "student-work"
  | "inquiries"
  | "staff"
  | "subscribers"
  | "settings"
export type ProductDraft = Omit<Product, "id" | "sizes" | "stock" | "sku"> & {
  id?: string
  sizes: string
  stock: string
}
export type GalleryDraft = Omit<GalleryItem, "id" | "w" | "h" | "productId"> & {
  id?: string
  orientation: "portrait" | "landscape"
  productId: string
}
export type StudentWorkDraft = StudentWorkGroup
export type AdminFeedback = {
  status: "success" | "error"
  title: string
  message: string
}
export type PendingDeletion = {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void | Promise<void>
}
export type InquiryDetail = {
  id: string
  source: "product" | "contact" | "admission"
  name: string
  email: string
  phone: string
  subject: string
  date: string
  status: string
  message: string
  product?: string
  size?: string
  quantity?: number
  course?: string
  educationalBackground?: string
  portfolio?: string
  motivation?: string
}

export const NAV_ITEMS: { id: AdminView; label: string; index: string }[] = [
  { id: "overview", label: "Overview", index: "01" },
  { id: "products", label: "Products", index: "02" },
  { id: "gallery", label: "Gallery", index: "03" },
  { id: "student-work", label: "Student Work", index: "04" },
  { id: "inquiries", label: "Inquiries", index: "05" },
  { id: "staff", label: "Staff", index: "06" },
  { id: "subscribers", label: "Subscribers", index: "07" },
  { id: "settings", label: "Settings", index: "08" },
]

const EMPTY_PRODUCT: ProductDraft = {
  name: "",
  category: "READY TO WEAR",
  price: "",
  tag: "",
  image: "",
  sizes: "XS, S, M, L",
  description: "",
  stock: "0",
}
const ADMIN_PAGE_SIZE = 6
const ADMIN_THEME_KEY = "aaujar-admin-theme"
const NOTIFICATION_CHECK_KEY = "aaujar-admin-notifications-last-viewed"

function productPriceValue(price: string) {
  return Number(price.replace(/[^\d.]/g, "")) || 0
}

type AdminContextValue = {
  NAV_ITEMS: typeof NAV_ITEMS
  title: string
  currentUser: AdminSessionUser | null
  isAdmin: boolean
  view: AdminView
  setView: Dispatch<SetStateAction<AdminView>>
  adminMenuOpen: boolean
  setAdminMenuOpen: Dispatch<SetStateAction<boolean>>
  notificationOpen: boolean
  setNotificationOpen: Dispatch<SetStateAction<boolean>>
  lastNotificationCheck: number
  setLastNotificationCheck: Dispatch<SetStateAction<number>>
  adminTheme: "light" | "dark"
  setAdminTheme: Dispatch<SetStateAction<"light" | "dark">>
  productInquiries: ProductInquiry[]
  setProductInquiries: Dispatch<
    SetStateAction<ProductInquiry[]>
  >
  generalInquiries: GeneralInquiry[]
  setGeneralInquiries: Dispatch<SetStateAction<GeneralInquiry[]>>
  staff: StaffMember[]
  setStaff: Dispatch<SetStateAction<StaffMember[]>>
  subscribers: Subscriber[]
  setSubscribers: Dispatch<SetStateAction<Subscriber[]>>
  inquiryDetail: InquiryDetail | null
  setInquiryDetail: Dispatch<SetStateAction<InquiryDetail | null>>
  productDraft: ProductDraft | null
  setProductDraft: Dispatch<SetStateAction<ProductDraft | null>>
  galleryDraft: GalleryDraft | null
  setGalleryDraft: Dispatch<SetStateAction<GalleryDraft | null>>
  studentWorkDraft: StudentWorkDraft | null
  setStudentWorkDraft: Dispatch<SetStateAction<StudentWorkDraft | null>>
  staffDraft: StaffDraft | null
  setStaffDraft: Dispatch<SetStateAction<StaffDraft | null>>
  passwordForm: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }
  setPasswordForm: Dispatch<
    SetStateAction<{
      currentPassword: string
      newPassword: string
      confirmPassword: string
    }>
  >
  adminFeedback: AdminFeedback | null
  setAdminFeedback: Dispatch<SetStateAction<AdminFeedback | null>>
  busyAction: string | null
  isBusy: (key: string) => boolean
  formErrors: Record<string, string>
  setFieldError: (key: string, message: string) => void
  clearFormError: (key: string) => void
  clearFormErrors: () => void
  pendingDeletion: PendingDeletion | null
  setPendingDeletion: Dispatch<SetStateAction<PendingDeletion | null>>
  newProductCategory: string
  setNewProductCategory: Dispatch<SetStateAction<string>>
  newGalleryCategory: string
  setNewGalleryCategory: Dispatch<SetStateAction<string>>
  productSearch: string
  setProductSearch: Dispatch<SetStateAction<string>>
  productCategoryFilter: string
  setProductCategoryFilter: Dispatch<SetStateAction<string>>
  productPage: number
  setProductPage: Dispatch<SetStateAction<number>>
  gallerySearch: string
  setGallerySearch: Dispatch<SetStateAction<string>>
  galleryCategoryFilter: string
  setGalleryCategoryFilter: Dispatch<SetStateAction<string>>
  galleryPage: number
  setGalleryPage: Dispatch<SetStateAction<number>>
  inquirySearch: string
  setInquirySearch: Dispatch<SetStateAction<string>>
  inquiryStatusFilter: string
  setInquiryStatusFilter: Dispatch<SetStateAction<string>>
  productInquiryPage: number
  setProductInquiryPage: Dispatch<SetStateAction<number>>
  generalInquiryPage: number
  setGeneralInquiryPage: Dispatch<SetStateAction<number>>
  subscriberSearch: string
  setSubscriberSearch: Dispatch<SetStateAction<string>>
  subscriberStatusFilter: string
  setSubscriberStatusFilter: Dispatch<SetStateAction<string>>
  subscriberPage: number
  setSubscriberPage: Dispatch<SetStateAction<number>>
  productSort: string
  setProductSort: Dispatch<SetStateAction<string>>
  gallerySort: string
  setGallerySort: Dispatch<SetStateAction<string>>
  inquirySort: string
  setInquirySort: Dispatch<SetStateAction<string>>
  subscriberSort: string
  setSubscriberSort: Dispatch<SetStateAction<string>>
  filteredProducts: Product[]
  productPages: number
  currentProductPage: number
  visibleAdminProducts: Product[]
  filteredGalleryItems: GalleryItem[]
  galleryPages: number
  currentGalleryPage: number
  visibleAdminGallery: GalleryItem[]
  filteredProductInquiries: ProductInquiry[]
  filteredGeneralInquiries: GeneralInquiry[]
  productInquiryPages: number
  currentProductInquiryPage: number
  visibleProductInquiries: ProductInquiry[]
  generalInquiryPages: number
  currentGeneralInquiryPage: number
  visibleGeneralInquiries: GeneralInquiry[]
  filteredSubscribers: Subscriber[]
  subscriberPages: number
  currentSubscriberPage: number
  visibleSubscribers: Subscriber[]
  newApplications: number
  newInquiries: number
  newSubscribers: number
  lowStockProducts: number
  notificationTotal: number
  toggleAdminTheme: () => void
  toggleNotifications: () => void
  closeNotifications: () => void
  toggleAdminMenu: () => void
  openNewProduct: () => void
  addProductCategory: (event: FormEvent) => Promise<void> | void
  addGalleryCategory: (event: FormEvent) => Promise<void> | void
  deleteProductCategory: (category: string) => Promise<void> | void
  deleteGalleryCategory: (category: string) => Promise<void> | void
  openEditProduct: (product: Product) => void
  saveProduct: (event: FormEvent) => Promise<void> | void
  deleteProduct: (id: string) => Promise<void> | void
  handleImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
    target: "product" | "settings" | "gallery",
  ) => Promise<void> | void
  handleStudentImages: (
    event: ChangeEvent<HTMLInputElement>,
  ) => Promise<void> | void
  handleStaffImage: (
    event: ChangeEvent<HTMLInputElement>,
  ) => Promise<void> | void
  addImagesToStudentGroup: (
    event: ChangeEvent<HTMLInputElement>,
    slug: string,
  ) => Promise<void> | void
  saveSettings: (event: FormEvent) => Promise<void> | void
  changePassword: (event: FormEvent) => Promise<void> | void
  saveGalleryItem: (event: FormEvent) => Promise<void> | void
  deleteGalleryItem: (id: string) => Promise<void> | void
  saveStudentWork: (event: FormEvent) => Promise<void> | void
  deleteStudentWork: (slug: string) => Promise<void> | void
  deleteStudentWorkImage: (image: string, index: number) => Promise<void> | void
  changeInquiryStatus: (
    status: "New" | "Reviewed" | "Completed" | "Cancelled",
  ) => Promise<void> | void
  deleteInquiry: (detail: InquiryDetail) => Promise<void> | void
  saveStaffMember: (event: FormEvent) => Promise<void> | void
  deleteStaffMember: (id: string) => Promise<void> | void
  changeSubscriberStatus: (
    subscriber: Subscriber,
    status: Subscriber["status"],
  ) => Promise<void> | void
  removeSubscriber: (subscriber: Subscriber) => Promise<void> | void
  exportSubscribers: () => Promise<void> | void
  sendSubscriberDigest: () => Promise<void> | void
  exportInquiries: () => Promise<void> | void
  confirmPendingDeletion: () => Promise<void> | void
}

const AdminContext = createContext<AdminContextValue | null>(null)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<AdminView>("overview")
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const [productInquiries, setProductInquiries] = useState<ProductInquiry[]>([])
  const [generalInquiries, setGeneralInquiries] = useState<GeneralInquiry[]>([])
  const [inquiryDetail, setInquiryDetail] = useState<InquiryDetail | null>(null)
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [staffDraft, setStaffDraft] = useState<StaffDraft | null>(null)
  const [productDraft, setProductDraft] = useState<ProductDraft | null>(null)
  const [galleryDraft, setGalleryDraft] = useState<GalleryDraft | null>(null)
  const [studentWorkDraft, setStudentWorkDraft] =
    useState<StudentWorkDraft | null>(null)
  const [adminFeedback, setAdminFeedback] = useState<AdminFeedback | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const busyActionRef = useRef<string | null>(null)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [sessionActive, setSessionActive] = useState(hasSession)
  const [currentUser, setCurrentUser] = useState<AdminSessionUser | null>(() =>
    hasSession() ? getSessionUser() : null,
  )
  const isAdmin = currentUser?.role === "Admin"

  useEffect(() => {
    const syncSession = () => setSessionActive(hasSession())
    window.addEventListener(SESSION_CHANGE_EVENT, syncSession)
    window.addEventListener("storage", syncSession)
    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, syncSession)
      window.removeEventListener("storage", syncSession)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setCurrentUser(sessionActive ? getSessionUser() : null)

    if (!sessionActive) {
      setStaff([])
      setProductInquiries([])
      setGeneralInquiries([])
      setSubscribers([])
      return
    }

    apiGet<AdminSessionUser>("/api/auth/me")
      .then(async (response) => {
        if (cancelled) return
        setCurrentUser(response.data)
        setSessionUser(response.data)
        try {
          const data = await fetchAdminData()
          if (cancelled) return
          setStaff(data.staff)
          setProductInquiries(data.productInquiries)
          setGeneralInquiries(data.generalInquiries)
          setSubscribers(data.subscribers)
        } catch {
          if (cancelled) return
          setAdminFeedback({
            status: "error",
            title: "Admin data could not be loaded.",
            message:
              "Staff, inquiry and subscriber data is unavailable. Please refresh and try again.",
          })
        }
      })
      .catch((error) => {
        if (cancelled) return
        if (isAuthError(error)) {
          clearSession()
          setCurrentUser(null)
          return
        }
        setAdminFeedback({
          status: "error",
          title: "Server is waking up.",
          message:
            "We couldn't reach the server just now. Your session is still saved — please wait a moment and refresh.",
        })
      })

    return () => {
      cancelled = true
    }
  }, [sessionActive])

  const runAction = async (key: string, action: () => void | Promise<void>) => {
    if (busyActionRef.current) return
    busyActionRef.current = key
    setBusyAction(key)
    try {
      await action()
    } finally {
      busyActionRef.current = null
      setBusyAction(null)
    }
  }

  const setFieldError = (key: string, message: string) =>
    setFormErrors((current) => ({ ...current, [key]: message }))

  const clearFormError = (key: string) =>
    setFormErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })

  const clearFormErrors = () => setFormErrors({})

  const isBusy = (key: string) => busyAction === key

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [pendingDeletion, setPendingDeletion] =
    useState<PendingDeletion | null>(null)
  const [newProductCategory, setNewProductCategory] = useState("")
  const [newGalleryCategory, setNewGalleryCategory] = useState("")
  const [productSearch, setProductSearch] = useState("")
  const [productCategoryFilter, setProductCategoryFilter] = useState("ALL")
  const [productPage, setProductPage] = useState(1)
  const [gallerySearch, setGallerySearch] = useState("")
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState("ALL")
  const [galleryPage, setGalleryPage] = useState(1)
  const [inquirySearch, setInquirySearch] = useState("")
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState("ALL")
  const [productInquiryPage, setProductInquiryPage] = useState(1)
  const [generalInquiryPage, setGeneralInquiryPage] = useState(1)
  const [subscriberSearch, setSubscriberSearch] = useState("")
  const [subscriberStatusFilter, setSubscriberStatusFilter] = useState("ALL")
  const [subscriberPage, setSubscriberPage] = useState(1)
  const [productSort, setProductSort] = useState("newest")
  const [gallerySort, setGallerySort] = useState("newest")
  const [inquirySort, setInquirySort] = useState("newest")
  const [subscriberSort, setSubscriberSort] = useState("newest")
  const [adminTheme, setAdminTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem(ADMIN_THEME_KEY) === "dark" ? "dark" : "light",
  )
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [lastNotificationCheck, setLastNotificationCheck] = useState(
    () => Number(localStorage.getItem(NOTIFICATION_CHECK_KEY)) || 0,
  )
  const {
    products,
    setProducts,
    galleryItems,
    setGalleryItems,
    studentWorks,
    setStudentWorks,
    settings,
    setSettings,
    productCategories,
    setProductCategories,
    galleryCategories,
    setGalleryCategories,
  } = useSiteData()

  const title = NAV_ITEMS.find((item) => item.id === view)?.label ?? "Overview"
  const filteredProducts = products
    .filter((product) => {
      const term = productSearch.trim().toLowerCase()
      return (
        (productCategoryFilter === "ALL" ||
          product.category === productCategoryFilter) &&
        (!term ||
          `${product.name} ${product.sku} ${product.category}`
            .toLowerCase()
            .includes(term))
      )
    })
    .sort((a, b) => {
      if (productSort === "name") return a.name.localeCompare(b.name)
      if (productSort === "category")
        return (
          a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
        )
      if (productSort === "price")
        return productPriceValue(a.price) - productPriceValue(b.price)
      if (productSort === "price-desc")
        return productPriceValue(b.price) - productPriceValue(a.price)
      if (productSort === "stock") return a.stock - b.stock
      if (productSort === "stock-desc") return b.stock - a.stock
      return String(b.id).localeCompare(String(a.id))
    })
  const productPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ADMIN_PAGE_SIZE),
  )
  const currentProductPage = Math.min(productPage, productPages)
  const visibleAdminProducts = filteredProducts.slice(
    (currentProductPage - 1) * ADMIN_PAGE_SIZE,
    currentProductPage * ADMIN_PAGE_SIZE,
  )
  const filteredGalleryItems = galleryItems
    .filter((item) => {
      const term = gallerySearch.trim().toLowerCase()
      return (
        (galleryCategoryFilter === "ALL" ||
          item.cat === galleryCategoryFilter) &&
        (!term || `${item.title} ${item.cat}`.toLowerCase().includes(term))
      )
    })
    .sort((a, b) => {
      if (gallerySort === "title") return a.title.localeCompare(b.title)
      if (gallerySort === "category")
        return a.cat.localeCompare(b.cat) || a.title.localeCompare(b.title)
      return String(b.id).localeCompare(String(a.id))
    })
  const galleryPages = Math.max(
    1,
    Math.ceil(filteredGalleryItems.length / ADMIN_PAGE_SIZE),
  )
  const currentGalleryPage = Math.min(galleryPage, galleryPages)
  const visibleAdminGallery = filteredGalleryItems.slice(
    (currentGalleryPage - 1) * ADMIN_PAGE_SIZE,
    currentGalleryPage * ADMIN_PAGE_SIZE,
  )
  const filteredProductInquiries = productInquiries
    .filter((inquiry) => {
      const term = inquirySearch.trim().toLowerCase()
      return (
        (inquiryStatusFilter === "ALL" ||
          inquiry.status === inquiryStatusFilter) &&
        (!term ||
          `${inquiry.customerName} ${inquiry.email} ${inquiry.productName}`
            .toLowerCase()
            .includes(term))
      )
    })
    .sort((a, b) => {
      if (inquirySort === "oldest")
        return String(a.id).localeCompare(String(b.id))
      if (inquirySort === "status") return a.status.localeCompare(b.status)
      if (inquirySort === "name")
        return a.customerName.localeCompare(b.customerName)
      return String(b.id).localeCompare(String(a.id))
    })
  const filteredGeneralInquiries = generalInquiries
    .filter((inquiry) => {
      const term = inquirySearch.trim().toLowerCase()
      return (
        (inquiryStatusFilter === "ALL" ||
          inquiry.status === inquiryStatusFilter) &&
        (!term ||
          `${inquiry.name} ${inquiry.email} ${inquiry.subject} ${inquiry.source} ${inquiry.course}`
            .toLowerCase()
            .includes(term))
      )
    })
    .sort((a, b) => {
      if (inquirySort === "oldest")
        return String(a.id).localeCompare(String(b.id))
      if (inquirySort === "status") return a.status.localeCompare(b.status)
      if (inquirySort === "name") return a.name.localeCompare(b.name)
      return String(b.id).localeCompare(String(a.id))
    })
  const productInquiryPages = Math.max(
    1,
    Math.ceil(filteredProductInquiries.length / ADMIN_PAGE_SIZE),
  )
  const currentProductInquiryPage = Math.min(
    productInquiryPage,
    productInquiryPages,
  )
  const visibleProductInquiries = filteredProductInquiries.slice(
    (currentProductInquiryPage - 1) * ADMIN_PAGE_SIZE,
    currentProductInquiryPage * ADMIN_PAGE_SIZE,
  )
  const generalInquiryPages = Math.max(
    1,
    Math.ceil(filteredGeneralInquiries.length / ADMIN_PAGE_SIZE),
  )
  const currentGeneralInquiryPage = Math.min(
    generalInquiryPage,
    generalInquiryPages,
  )
  const visibleGeneralInquiries = filteredGeneralInquiries.slice(
    (currentGeneralInquiryPage - 1) * ADMIN_PAGE_SIZE,
    currentGeneralInquiryPage * ADMIN_PAGE_SIZE,
  )
  const filteredSubscribers = subscribers
    .filter((subscriber) => {
      const term = subscriberSearch.trim().toLowerCase()
      return (
        (subscriberStatusFilter === "ALL" ||
          subscriber.status === subscriberStatusFilter) &&
        (!term || subscriber.email.toLowerCase().includes(term))
      )
    })
    .sort((a, b) => {
      if (subscriberSort === "oldest")
        return (
          new Date(a.subscribedAt).getTime() -
          new Date(b.subscribedAt).getTime()
        )
      if (subscriberSort === "status") return a.status.localeCompare(b.status)
      if (subscriberSort === "email") return a.email.localeCompare(b.email)
      return (
        new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime()
      )
    })
  const subscriberPages = Math.max(
    1,
    Math.ceil(filteredSubscribers.length / ADMIN_PAGE_SIZE),
  )
  const currentSubscriberPage = Math.min(subscriberPage, subscriberPages)
  const visibleSubscribers = filteredSubscribers.slice(
    (currentSubscriberPage - 1) * ADMIN_PAGE_SIZE,
    currentSubscriberPage * ADMIN_PAGE_SIZE,
  )
  const newApplications = generalInquiries.filter(
    (inquiry) => inquiry.status === "New" && inquiry.source === "admission",
  ).length
  const newInquiries =
    productInquiries.filter((inquiry) => inquiry.status === "New").length +
    generalInquiries.filter(
      (inquiry) => inquiry.status === "New" && inquiry.source !== "admission",
    ).length
  const newSubscribers = subscribers.filter(
    (subscriber) =>
      new Date(subscriber.subscribedAt).getTime() > lastNotificationCheck,
  ).length
  const lowStockProducts = products.filter(
    (product) => product.stock < 3,
  ).length
  const notificationTotal =
    newApplications + newInquiries + newSubscribers + lowStockProducts

  const toggleAdminTheme = () => {
    const next = adminTheme === "light" ? "dark" : "light"
    localStorage.setItem(ADMIN_THEME_KEY, next)
    setAdminTheme(next)
  }

  const toggleNotifications = () => {
    const nextOpen = !notificationOpen
    setNotificationOpen(nextOpen)
    if (nextOpen) {
      const now = Date.now()
      localStorage.setItem(NOTIFICATION_CHECK_KEY, String(now))
    } else {
      setLastNotificationCheck(
        Number(localStorage.getItem(NOTIFICATION_CHECK_KEY)) || Date.now(),
      )
    }
  }

  const closeNotifications = () => {
    setNotificationOpen(false)
    setLastNotificationCheck(
      Number(localStorage.getItem(NOTIFICATION_CHECK_KEY)) || Date.now(),
    )
  }

  const toggleAdminMenu = () => {
    if (!adminMenuOpen && notificationOpen) closeNotifications()
    setAdminMenuOpen((open) => !open)
  }

  useEffect(() => {
    if (!adminMenuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const closeOnDesktop = () => {
      if (window.innerWidth > 720) setAdminMenuOpen(false)
    }
    window.addEventListener("resize", closeOnDesktop)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("resize", closeOnDesktop)
    }
  }, [adminMenuOpen])

  useEffect(() => {
    if (
      !productDraft &&
      !galleryDraft &&
      !studentWorkDraft &&
      !inquiryDetail &&
      !staffDraft
    )
      return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProductDraft(null)
        setGalleryDraft(null)
        setStudentWorkDraft(null)
        setInquiryDetail(null)
        setStaffDraft(null)
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [productDraft, galleryDraft, studentWorkDraft, inquiryDetail, staffDraft])

  const openNewProduct = () => {
    setProductDraft({ ...EMPTY_PRODUCT, category: productCategories[0] ?? "" })
  }

  const addProductCategory = (event: FormEvent) => {
    event.preventDefault()
    const category = newProductCategory.trim().toUpperCase()
    if (!category) {
      setFieldError("productCategory", "Enter a category name.")
      return
    }
    clearFormError("productCategory")
    if (productCategories.includes(category)) {
      setAdminFeedback({
        status: "error",
        title: "Category already exists.",
        message: `“${category}” is already available in product categories.`,
      })
      return
    }
    const next = [...productCategories, category]
    return runAction("addProductCategory", () => {
      try {
        storeProductCategories(next)
        setProductCategories(next)
        setNewProductCategory("")
        setAdminFeedback({
          status: "success",
          title: "Product category created.",
          message: `“${category}” is now available when adding or editing products.`,
        })
      } catch {
        setFieldError(
          "productCategory",
          "The category could not be saved. Please try again.",
        )
        setAdminFeedback({
          status: "error",
          title: "Category could not be created.",
          message:
            "The category could not be saved in this browser. Please try again.",
        })
      }
    })
  }

  const addGalleryCategory = (event: FormEvent) => {
    event.preventDefault()
    const category = newGalleryCategory.trim().toUpperCase()
    if (!category) {
      setFieldError("galleryCategory", "Enter a category name.")
      return
    }
    clearFormError("galleryCategory")
    if (galleryCategories.includes(category)) {
      setAdminFeedback({
        status: "error",
        title: "Category already exists.",
        message: `“${category}” is already available in gallery categories.`,
      })
      return
    }
    const next = [...galleryCategories, category]
    return runAction("addGalleryCategory", () => {
      try {
        storeGalleryCategories(next)
        setGalleryCategories(next)
        setNewGalleryCategory("")
        setAdminFeedback({
          status: "success",
          title: "Gallery category created.",
          message: `“${category}” is now available when adding or editing gallery images.`,
        })
      } catch {
        setFieldError(
          "galleryCategory",
          "The category could not be saved. Please try again.",
        )
        setAdminFeedback({
          status: "error",
          title: "Category could not be created.",
          message:
            "The category could not be saved in this browser. Please try again.",
        })
      }
    })
  }

  const deleteProductCategory = (category: string) => {
    if (products.some((product) => product.category === category)) {
      setAdminFeedback({
        status: "error",
        title: "Category is still in use.",
        message: `Move or delete every product in “${category}” before deleting this category.`,
      })
      return
    }
    if (productCategories.length === 1) {
      setAdminFeedback({
        status: "error",
        title: "Category cannot be deleted.",
        message: "At least one product category must remain available.",
      })
      return
    }
    return runAction("deleteProductCategory", () => {
      try {
        const next = productCategories.filter((item) => item !== category)
        storeProductCategories(next)
        setProductCategories(next)
        setAdminFeedback({
          status: "success",
          title: "Product category deleted.",
          message: `“${category}” was removed successfully.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Category could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const deleteGalleryCategory = (category: string) => {
    if (galleryItems.some((item) => item.cat === category)) {
      setAdminFeedback({
        status: "error",
        title: "Category is still in use.",
        message: `Move or delete every gallery image in “${category}” before deleting this category.`,
      })
      return
    }
    if (galleryCategories.length === 1) {
      setAdminFeedback({
        status: "error",
        title: "Category cannot be deleted.",
        message: "At least one gallery category must remain available.",
      })
      return
    }
    return runAction("deleteGalleryCategory", () => {
      try {
        const next = galleryCategories.filter((item) => item !== category)
        storeGalleryCategories(next)
        setGalleryCategories(next)
        setAdminFeedback({
          status: "success",
          title: "Gallery category deleted.",
          message: `“${category}” was removed successfully.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Category could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const openEditProduct = (product: Product) => {
    const { id, name, category, price, tag, image, sizes, description, stock } =
      product
    setProductDraft({
      id,
      name,
      category,
      price,
      tag,
      image,
      description,
      sizes: sizes.join(", "),
      stock: String(stock),
    })
  }

  const saveProduct = (event: FormEvent) => {
    event.preventDefault()
    if (!productDraft) return
    if (!productDraft.name.trim()) {
      setFieldError("name", "Product name is required.")
      return
    }
    clearFormError("name")

    const existingProduct = products.find((item) => item.id === productDraft.id)
    const product: Product = {
      ...productDraft,
      id: productDraft.id ?? String(Date.now()),
      image: productDraft.image || I.modelWhite,
      sizes: productDraft.sizes
        .split(",")
        .map((size) => size.trim().toUpperCase())
        .filter(Boolean),
      sku: existingProduct?.sku ?? `AAU-${Date.now().toString().slice(-6)}`,
      stock: Math.max(0, Number(productDraft.stock) || 0),
    }
    const next = productDraft.id
      ? products.map((item) => (item.id === product.id ? product : item))
      : [product, ...products]

    return runAction("saveProduct", async () => {
      try {
        const synced = await storeProducts(next)
        setProducts(synced)
        setProductPage(1)
        setProductDraft(null)
        setAdminFeedback({
          status: "success",
          title: productDraft.id ? "Product updated." : "Product created.",
          message: productDraft.id
            ? `${product.name} was updated successfully.`
            : `${product.name} was added to the shop successfully.`,
        })
      } catch {
        setFieldError(
          "productForm",
          "The product could not be saved. Try a smaller image and submit again.",
        )
        setAdminFeedback({
          status: "error",
          title: "Product could not be saved.",
          message:
            "The image may be too large for browser storage. Try a smaller image and submit again.",
        })
      }
    })
  }

  const deleteProduct = (id: string) => {
    const product = products.find((item) => item.id === id)
    const nextProducts = products.filter((item) => item.id !== id)
    const nextGalleryItems = galleryItems.map((item) =>
      item.productId === id ? { ...item, productId: undefined } : item,
    )
    return runAction("deleteProduct", async () => {
      try {
        const [syncedProducts, syncedGalleryItems] = await Promise.all([
          storeProducts(nextProducts),
          storeGalleryItems(nextGalleryItems),
        ])
        setProducts(syncedProducts)
        setGalleryItems(syncedGalleryItems)
        setAdminFeedback({
          status: "success",
          title: "Product deleted.",
          message: `${product?.name ?? "The selected product"} was removed, and its gallery links were cleared.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Product could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const handleImageUpload = (
    event: ChangeEvent<HTMLInputElement>,
    target: "product" | "settings" | "gallery",
  ) =>
    runAction(`upload:${target}`, async () => {
      const file = event.target.files?.[0]
      if (!file) return
      const value = await resolveImageValue(file)
      if (target === "product") {
        setProductDraft((current) =>
          current ? { ...current, image: value } : current,
        )
      } else if (target === "settings") {
        setSettings((current) => ({ ...current, logo: value }))
      } else {
        setGalleryDraft((current) =>
          current ? { ...current, src: value } : current,
        )
      }
    })

  const handleStudentImages = (event: ChangeEvent<HTMLInputElement>) =>
    runAction("upload:student", async () => {
      const files = Array.from(event.target.files ?? [])
      if (!files.length) return
      const images = await Promise.all(files.map(resolveImageValue))
      setStudentWorkDraft((current) =>
        current
          ? {
              ...current,
              image: current.image || images[0],
              heroImage: current.heroImage || images[0],
              images: [...current.images, ...images],
            }
          : current,
      )
    })

  const handleStaffImage = (event: ChangeEvent<HTMLInputElement>) =>
    runAction("upload:staff", async () => {
      const file = event.target.files?.[0]
      if (!file) return
      const value = await resolveImageValue(file)
      setStaffDraft((current) =>
        current ? { ...current, avatar: value } : current,
      )
    })

  const addImagesToStudentGroup = (
    event: ChangeEvent<HTMLInputElement>,
    slug: string,
  ) =>
    runAction(`upload:group:${slug}`, async () => {
      const files = Array.from(event.target.files ?? [])
      if (!files.length) return
      const images = await Promise.all(files.map(resolveImageValue))
      const next = studentWorks.map((group) =>
        group.slug === slug
          ? {
              ...group,
              image: group.image || images[0],
              heroImage: group.heroImage || images[0],
              images: [...group.images, ...images],
            }
          : group,
      )
      try {
        const synced = await storeStudentWorks(next)
        setStudentWorks(synced)
        event.target.value = ""
        setAdminFeedback({
          status: "success",
          title: "Images uploaded.",
          message: `${images.length} image${
            images.length === 1 ? "" : "s"
          } added to the student work group.`,
        })
      } catch {
        setFieldError(
          `groupImages:${slug}`,
          "Images could not be uploaded. Try smaller files.",
        )
        setAdminFeedback({
          status: "error",
          title: "Images could not be uploaded.",
          message:
            "The files may be too large for browser storage. Try smaller images.",
        })
      }
    })

  const saveSettings = (event: FormEvent) => {
    event.preventDefault()
    const errors: Record<string, string> = {}
    if (!settings.name.trim()) errors.settingsName = "Business name is required."
    if (!settings.email.trim()) errors.settingsEmail = "Email is required."
    if (Object.keys(errors).length) {
      setFormErrors((current) => ({ ...current, ...errors }))
      return
    }
    clearFormError("settingsName")
    clearFormError("settingsEmail")
    return runAction("saveSettings", async () => {
      try {
        await storeBusinessSettings(settings)
        setAdminFeedback({
          status: "success",
          title: "Settings saved.",
          message:
            "Your business information and branding were updated successfully.",
        })
      } catch {
        setFieldError(
          "settingsForm",
          "Settings could not be saved. Check your connection and try again.",
        )
        setAdminFeedback({
          status: "error",
          title: "Settings could not be saved.",
          message:
            "The server did not confirm the change. Check your connection and try again.",
        })
      }
    })
  }

  const changePassword = (event: FormEvent) => {
    event.preventDefault()
    const errors: Record<string, string> = {}
    if (!passwordForm.currentPassword.trim())
      errors.currentPassword = "Current password is required."
    if (!passwordForm.newPassword.trim())
      errors.newPassword = "New password is required."
    if (!passwordForm.confirmPassword.trim())
      errors.confirmPassword = "Confirm the new password."
    if (
      passwordForm.newPassword &&
      passwordForm.newPassword !== passwordForm.confirmPassword
    )
      errors.confirmPassword = "Passwords do not match."
    if (Object.keys(errors).length) {
      setFormErrors((current) => ({ ...current, ...errors }))
      setAdminFeedback({
        status: "error",
        title: errors.confirmPassword?.includes("match")
          ? "Passwords do not match."
          : "Password fields are required.",
        message: "Please check the password fields and try again.",
      })
      return
    }
    setFormErrors({})
    return runAction("changePassword", async () => {
      try {
        await apiPatch("/api/auth/password", {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        })
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
        setAdminFeedback({
          status: "success",
          title: "Password updated.",
          message: "Use your new password the next time you sign in.",
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Please try again."
        setFieldError("passwordForm", message)
        setAdminFeedback({
          status: "error",
          title: "Password could not be updated.",
          message,
        })
      }
    })
  }

  const saveGalleryItem = (event: FormEvent) => {
    event.preventDefault()
    if (!galleryDraft) return
    if (!galleryDraft.title.trim()) {
      setFieldError("title", "Image name is required.")
      return
    }
    clearFormError("title")
    const item: GalleryItem = {
      id: galleryDraft.id ?? String(Date.now()),
      title: galleryDraft.title,
      cat: galleryDraft.cat,
      src: galleryDraft.src,
      w: galleryDraft.orientation === "landscape" ? 2 : 1,
      h: galleryDraft.orientation === "portrait" ? 2 : 1,
      productId: galleryDraft.productId || undefined,
    }
    const editing = Boolean(galleryDraft.id)
    const next = editing
      ? galleryItems.map((current) => (current.id === item.id ? item : current))
      : [item, ...galleryItems]
    return runAction("saveGalleryItem", async () => {
      try {
        const synced = await storeGalleryItems(next)
        setGalleryItems(synced)
        setGalleryPage(1)
        setGalleryDraft(null)
        setAdminFeedback({
          status: "success",
          title: editing ? "Gallery image updated." : "Gallery image added.",
          message: `${item.title} was saved to the gallery successfully.`,
        })
      } catch {
        setFieldError(
          "galleryForm",
          "The image could not be saved. Try a smaller file.",
        )
        setAdminFeedback({
          status: "error",
          title: "Gallery image could not be saved.",
          message:
            "The image may be too large for browser storage. Try a smaller image.",
        })
      }
    })
  }

  const deleteGalleryItem = (id: string) => {
    const next = galleryItems.filter((item) => item.id !== id)
    return runAction("deleteGalleryItem", async () => {
      try {
        const synced = await storeGalleryItems(next)
        setGalleryItems(synced)
        setAdminFeedback({
          status: "success",
          title: "Gallery image deleted.",
          message: "The selected image was removed from the gallery.",
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Gallery image could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const saveStudentWork = (event: FormEvent) => {
    event.preventDefault()
    if (!studentWorkDraft) return
    if (!studentWorkDraft.title.trim()) {
      setFieldError("title", "Group / project name is required.")
      return
    }
    clearFormError("title")
    if (!studentWorkDraft.images.length) {
      setFieldError(
        "studentImages",
        "Upload at least one image before saving this group.",
      )
      setAdminFeedback({
        status: "error",
        title: "Student work needs an image.",
        message: "Upload at least one image before saving this group.",
      })
      return
    }
    const existing = studentWorks.some(
      (group) => group.slug === studentWorkDraft.slug,
    )
    const next = existing
      ? studentWorks.map((group) =>
          group.slug === studentWorkDraft.slug ? studentWorkDraft : group,
        )
      : [studentWorkDraft, ...studentWorks]
    return runAction("saveStudentWork", async () => {
      try {
        const synced = await storeStudentWorks(next)
        setStudentWorks(synced)
        setStudentWorkDraft(null)
        setAdminFeedback({
          status: "success",
          title: existing ? "Student work updated." : "Student work created.",
          message: `${studentWorkDraft.title} was saved successfully.`,
        })
      } catch {
        setFieldError(
          "studentForm",
          "Student work could not be saved. Try smaller images.",
        )
        setAdminFeedback({
          status: "error",
          title: "Student work could not be saved.",
          message:
            "The images may be too large for browser storage. Try smaller files.",
        })
      }
    })
  }

  const deleteStudentWork = (slug: string) => {
    const next = studentWorks.filter((group) => group.slug !== slug)
    return runAction("deleteStudentWork", async () => {
      try {
        const synced = await storeStudentWorks(next)
        setStudentWorks(synced)
        setAdminFeedback({
          status: "success",
          title: "Student work deleted.",
          message: "The selected student work group was removed.",
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Student work could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const deleteStudentWorkImage = (image: string, index: number) => {
    if (!studentWorkDraft) return
    const images = studentWorkDraft.images.filter(
      (_, imageIndex) => imageIndex !== index,
    )
    const nextDraft = {
      ...studentWorkDraft,
      images,
      image:
        studentWorkDraft.image === image
          ? (images[0] ?? "")
          : studentWorkDraft.image,
      heroImage:
        studentWorkDraft.heroImage === image
          ? (images[0] ?? "")
          : studentWorkDraft.heroImage,
    }
    const existing = studentWorks.some(
      (group) => group.slug === studentWorkDraft.slug,
    )
    return runAction("deleteStudentWorkImage", async () => {
      try {
        if (existing) {
          const nextGroups = studentWorks.map((group) =>
            group.slug === nextDraft.slug ? nextDraft : group,
          )
          const synced = await storeStudentWorks(nextGroups)
          setStudentWorks(synced)
        }
        setStudentWorkDraft(nextDraft)
        setAdminFeedback({
          status: "success",
          title: "Student work image deleted.",
          message:
            "The selected image was removed from this student work group.",
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Image could not be deleted.",
          message: "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const changeInquiryStatus = (
    status: "New" | "Reviewed" | "Completed" | "Cancelled",
  ) => {
    if (!inquiryDetail) return
    return runAction("changeInquiryStatus", async () => {
      try {
        const detail = inquiryDetail
        if (detail.source === "product") {
          await updateProductInquiryStatus(detail.id, status)
          setProductInquiries((current) =>
            current.map((inquiry) =>
              inquiry.id === detail.id ? { ...inquiry, status } : inquiry,
            ),
          )
        } else {
          await updateGeneralInquiryStatus(detail.id, status)
          setGeneralInquiries((current) =>
            current.map((inquiry) =>
              inquiry.id === detail.id ? { ...inquiry, status } : inquiry,
            ),
          )
        }
        setInquiryDetail({ ...detail, status })
        setAdminFeedback({
          status: "success",
          title: "Inquiry status updated.",
          message: `${detail.name}’s inquiry is now marked ${status}.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Status could not be updated.",
          message: "The inquiry status could not be saved. Please try again.",
        })
      }
    })
  }

  const deleteInquiry = (detail: InquiryDetail) => {
    return runAction("deleteInquiry", async () => {
      try {
        if (detail.source === "product") {
          await deleteProductInquiry(detail.id)
          setProductInquiries((current) =>
            current.filter((inquiry) => inquiry.id !== detail.id),
          )
        } else {
          await deleteGeneralInquiry(detail.id)
          setGeneralInquiries((current) =>
            current.filter((inquiry) => inquiry.id !== detail.id),
          )
        }
        setInquiryDetail(null)
        setAdminFeedback({
          status: "success",
          title: "Inquiry deleted.",
          message: `${detail.name}’s inquiry was removed successfully.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Inquiry could not be deleted.",
          message: "The inquiry could not be removed. Please try again.",
        })
      }
    })
  }

  const saveStaffMember = (event: FormEvent) => {
    event.preventDefault()
    if (!staffDraft) return
    if (staffDraft.id === currentUser?.id) {
      setAdminFeedback({
        status: "error",
        title: "You cannot edit your own account.",
        message: "Ask another administrator if this account needs to be changed.",
      })
      return
    }
    const errors: Record<string, string> = {}
    if (!staffDraft.name.trim()) errors.name = "Full name is required."
    if (!staffDraft.email.trim()) errors.email = "Email address is required."
    const exists = staff.some((member) => member.id === staffDraft.id)
    if (!exists && (staffDraft.password ?? "").length < 8) {
      errors.password = "Password must be at least 8 characters."
    }
    if (Object.keys(errors).length) {
      setFormErrors((current) => ({ ...current, ...errors }))
      return
    }
    clearFormError("name")
    clearFormError("email")
    clearFormError("password")
    if (!exists && !isAdmin) {
      setAdminFeedback({
        status: "error",
        title: "Only admins can create team accounts.",
        message: "Ask an administrator to add new admins or staff members.",
      })
      return
    }
    return runAction("saveStaffMember", async () => {
      try {
        if (!exists) {
          const { member, temporaryPassword } = await createStaffRecord(
            staffDraft,
            staffDraft.password,
          )
          setStaff((current) => [member, ...current])
          setStaffDraft(null)
          setAdminFeedback({
            status: "success",
            title: "Team account created.",
            message: temporaryPassword
              ? `${member.name} can sign in with ${member.email}. Temporary password: ${temporaryPassword}`
              : `${member.name} can sign in with ${member.email} and the password you set.`,
          })
          return
        }
        await updateStaffRecord(staffDraft)
        const { password: _password, ...updated } = staffDraft
        setStaff((current) =>
          current.map((member) => (member.id === updated.id ? updated : member)),
        )
        setStaffDraft(null)
        setAdminFeedback({
          status: "success",
          title: "Team account updated.",
          message: `${staffDraft.name} was saved successfully.`,
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Please try again."
        setFieldError("staffForm", message)
        setAdminFeedback({
          status: "error",
          title: "Team account could not be saved.",
          message,
        })
      }
    })
  }

  const deleteStaffMember = (id: string) => {
    if (id === currentUser?.id) {
      setAdminFeedback({
        status: "error",
        title: "You cannot delete your own account.",
        message: "Ask another administrator if this account needs to be removed.",
      })
      return
    }
    return runAction("deleteStaffMember", async () => {
      try {
        await deleteStaffRecord(id)
        setStaff((current) => current.filter((member) => member.id !== id))
        setAdminFeedback({
          status: "success",
          title: "Team account deleted.",
          message: "The selected team member was removed successfully.",
        })
      } catch (error) {
        setAdminFeedback({
          status: "error",
          title: "Team account could not be deleted.",
          message:
            error instanceof Error
              ? error.message
              : "The change could not be saved. Please try again.",
        })
      }
    })
  }

  const changeSubscriberStatus = (
    subscriber: Subscriber,
    status: Subscriber["status"],
  ) => {
    return runAction("changeSubscriberStatus", async () => {
      try {
        await updateSubscriberStatus(subscriber.id, status)
        setSubscribers((current) =>
          current.map((item) =>
            item.id === subscriber.id ? { ...item, status } : item,
          ),
        )
        setAdminFeedback({
          status: "success",
          title: "Subscriber status updated.",
          message: `${subscriber.email} is now marked ${status}.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Status could not be updated.",
          message: "The subscriber status could not be saved. Please try again.",
        })
      }
    })
  }

  const removeSubscriber = (subscriber: Subscriber) => {
    return runAction("removeSubscriber", async () => {
      try {
        await deleteSubscriber(subscriber.id)
        setSubscribers((current) =>
          current.filter((item) => item.id !== subscriber.id),
        )
        setAdminFeedback({
          status: "success",
          title: "Subscriber deleted.",
          message: `${subscriber.email} was permanently removed from the subscriber list.`,
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Subscriber could not be deleted.",
          message: "The subscriber could not be removed. Please try again.",
        })
      }
    })
  }

  const exportSubscribers = () =>
    runAction("exportSubscribers", () => {
      try {
        const rows = [
          ["Email", "Status", "Subscribed At"],
          ...filteredSubscribers.map((subscriber) => [
            subscriber.email,
            subscriber.status,
            formatDateTime(subscriber.subscribedAt),
          ]),
        ]
        const csv = rows
          .map((row) =>
            row
              .map((value) => `"${String(value).replace(/"/g, '""')}"`)
              .join(","),
          )
          .join("\n")
        const blob = new Blob([`\uFEFF${csv}`], {
          type: "text/csv;charset=utf-8",
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `aaujar-subscribers-${new Date().toISOString().slice(0, 10)}.csv`
        link.click()
        URL.revokeObjectURL(url)
        setAdminFeedback({
          status: "success",
          title: "Subscriber export created.",
          message: "The filtered subscriber CSV download has started.",
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Subscribers could not be exported.",
          message: "The CSV file could not be created. Please try again.",
        })
      }
    })

  const sendSubscriberDigest = () =>
    runAction("sendSubscriberDigest", async () => {
      try {
        const response = await sendDigestNow()
        const sent = response.data?.sent ?? 0
        const dryRun = response.result === "dry_run"
        setAdminFeedback({
          status: "success",
          title: dryRun ? "Digest dry run complete." : "Digest sent.",
          message: dryRun
            ? `Dry run: would send ${sent} update(s) to your active subscribers. No email was sent.`
            : `A broadcast with ${sent} update(s) was sent to your active subscribers.`,
        })
      } catch (error) {
        setAdminFeedback({
          status: "error",
          title: "Digest not sent.",
          message:
            error instanceof Error
              ? error.message
              : "The digest could not be sent. Please try again.",
        })
      }
    })

  const exportInquiries = () =>
    runAction("exportInquiries", () => {
      try {
        const csvCell = (value: unknown) => {
          let text = String(value ?? "")
          if (/^[=+\-@]/.test(text)) text = `'${text}`
          return `"${text.replace(/"/g, '""')}"`
        }
        const headers = [
          "Type",
          "Status",
          "Date",
          "Name",
          "Email",
          "Phone",
          "Subject",
          "Product",
          "Size",
          "Quantity",
          "Course",
          "Educational Background",
          "Portfolio",
          "Motivation",
          "Message",
        ]
        const productRows = productInquiries.map((inquiry) => [
          "Product Quote",
          inquiry.status,
          formatDateTime(inquiry.date),
          inquiry.customerName,
          inquiry.email,
          inquiry.phone,
          "Product quote request",
          inquiry.productName,
          inquiry.size,
          inquiry.quantity,
          "",
          "",
          "",
          "",
          inquiry.message,
        ])
        const generalRows = generalInquiries.map((inquiry) => [
          inquiry.source === "admission"
            ? "Admission Application"
            : "Contact Inquiry",
          inquiry.status,
          formatDateTime(inquiry.date),
          inquiry.name,
          inquiry.email,
          inquiry.phone,
          inquiry.subject,
          "",
          "",
          "",
          inquiry.course,
          inquiry.educationalBackground,
          inquiry.portfolio,
          inquiry.motivation,
          inquiry.message,
        ])
        const csv = [headers, ...productRows, ...generalRows]
          .map((row) => row.map(csvCell).join(","))
          .join("\n")
        const blob = new Blob([`\uFEFF${csv}`], {
          type: "text/csv;charset=utf-8",
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `aaujar-inquiries-${new Date().toISOString().slice(0, 10)}.csv`
        link.click()
        URL.revokeObjectURL(url)
        setAdminFeedback({
          status: "success",
          title: "Inquiry export created.",
          message: "Your CSV file download has started successfully.",
        })
      } catch {
        setAdminFeedback({
          status: "error",
          title: "Inquiries could not be exported.",
          message: "The CSV file could not be created. Please try again.",
        })
      }
    })

  const confirmPendingDeletion = async () => {
    const deletion = pendingDeletion
    if (!deletion) return
    try {
      await deletion.onConfirm()
      setPendingDeletion(null)
    } catch {
      setPendingDeletion(null)
      setAdminFeedback({
        status: "error",
        title: "Deletion could not be completed.",
        message: "The item could not be removed. Please try again.",
      })
    }
  }

  return (
    <AdminContext.Provider
      value={{
        NAV_ITEMS,
        title,
        currentUser,
        isAdmin,
        view,
        setView,
        adminMenuOpen,
        setAdminMenuOpen,
        notificationOpen,
        setNotificationOpen,
        lastNotificationCheck,
        setLastNotificationCheck,
        adminTheme,
        setAdminTheme,
        productInquiries,
        setProductInquiries,
        generalInquiries,
        setGeneralInquiries,
        staff,
        setStaff,
        subscribers,
        setSubscribers,
        inquiryDetail,
        setInquiryDetail,
        productDraft,
        setProductDraft,
        galleryDraft,
        setGalleryDraft,
        studentWorkDraft,
        setStudentWorkDraft,
        staffDraft,
        setStaffDraft,
        passwordForm,
        setPasswordForm,
        adminFeedback,
        setAdminFeedback,
        busyAction,
        isBusy,
        formErrors,
        setFieldError,
        clearFormError,
        clearFormErrors,
        pendingDeletion,
        setPendingDeletion,
        newProductCategory,
        setNewProductCategory,
        newGalleryCategory,
        setNewGalleryCategory,
        productSearch,
        setProductSearch,
        productCategoryFilter,
        setProductCategoryFilter,
        productPage,
        setProductPage,
        gallerySearch,
        setGallerySearch,
        galleryCategoryFilter,
        setGalleryCategoryFilter,
        galleryPage,
        setGalleryPage,
        inquirySearch,
        setInquirySearch,
        inquiryStatusFilter,
        setInquiryStatusFilter,
        productInquiryPage,
        setProductInquiryPage,
        generalInquiryPage,
        setGeneralInquiryPage,
        subscriberSearch,
        setSubscriberSearch,
        subscriberStatusFilter,
        setSubscriberStatusFilter,
        subscriberPage,
        setSubscriberPage,
        productSort,
        setProductSort,
        gallerySort,
        setGallerySort,
        inquirySort,
        setInquirySort,
        subscriberSort,
        setSubscriberSort,
        filteredProducts,
        productPages,
        currentProductPage,
        visibleAdminProducts,
        filteredGalleryItems,
        galleryPages,
        currentGalleryPage,
        visibleAdminGallery,
        filteredProductInquiries,
        filteredGeneralInquiries,
        productInquiryPages,
        currentProductInquiryPage,
        visibleProductInquiries,
        generalInquiryPages,
        currentGeneralInquiryPage,
        visibleGeneralInquiries,
        filteredSubscribers,
        subscriberPages,
        currentSubscriberPage,
        visibleSubscribers,
        newApplications,
        newInquiries,
        newSubscribers,
        lowStockProducts,
        notificationTotal,
        toggleAdminTheme,
        toggleNotifications,
        closeNotifications,
        toggleAdminMenu,
        openNewProduct,
        addProductCategory,
        addGalleryCategory,
        deleteProductCategory,
        deleteGalleryCategory,
        openEditProduct,
        saveProduct,
        deleteProduct,
        handleImageUpload,
        handleStudentImages,
        handleStaffImage,
        addImagesToStudentGroup,
        saveSettings,
        changePassword,
        saveGalleryItem,
        deleteGalleryItem,
        saveStudentWork,
        deleteStudentWork,
        deleteStudentWorkImage,
        changeInquiryStatus,
        deleteInquiry,
        saveStaffMember,
        deleteStaffMember,
        changeSubscriberStatus,
        removeSubscriber,
        exportSubscribers,
        sendSubscriberDigest,
        exportInquiries,
        confirmPendingDeletion,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider")
  }
  return context
}
