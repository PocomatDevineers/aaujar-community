import { I } from "@/shared/data/data"
import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { setCachedList } from "@/shared/utils/cacheLimit"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

const U = "https://images.unsplash.com/photo-"
const STORAGE_KEY = "aaujar-admin-products"
const DEMO_PRODUCTS_MIGRATION_KEY = "aaujar-demo-products-9-10-added"

export type Product = {
  id: string
  name: string
  category: string
  price: string
  tag: string
  image: string
  sizes: string[]
  description: string
  sku: string
  stock: number
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Ivory Drape Dress",
    category: "EVENING WEAR",
    price: "NPR 18,500",
    tag: "NEW",
    image: I.modelWhite,
    sizes: ["XS", "S", "M", "L"],
    description:
      "A fluid ivory drape in soft georgette, cut to fall effortlessly from shoulder to floor. Handfinished at the Aaujar studio.",
    sku: "AAU-EDD-001",
    stock: 4,
  },
  {
    id: "2",
    name: "Charcoal Structured Kurta",
    category: "READY TO WEAR",
    price: "NPR 12,000",
    tag: "BESTSELLER",
    image: I.modelBlack,
    sizes: ["S", "M", "L", "XL"],
    description:
      "Clean architectural lines in deep charcoal linen. A modern Nepali silhouette designed for everyday elegance.",
    sku: "AAU-CSK-002",
    stock: 8,
  },
  {
    id: "3",
    name: "Champagne Evening Gown",
    category: "COUTURE",
    price: "NPR 45,000",
    tag: "LIMITED",
    image: I.couturBeige,
    sizes: ["XS", "S", "M"],
    description:
      "A hand-draped champagne gown with delicate bead embellishment along the neckline. Made to order at the studio.",
    sku: "AAU-CEG-003",
    stock: 2,
  },
  {
    id: "4",
    name: "Maroon Embroidered Set",
    category: "FESTIVE WEAR",
    price: "NPR 24,000",
    tag: "NEW",
    image: I.couturMaroon,
    sizes: ["S", "M", "L"],
    description:
      "Rich maroon fabric with hand-embroidered Dhaka-inspired motifs. A celebration of Nepali craft in contemporary form.",
    sku: "AAU-MES-004",
    stock: 5,
  },
  {
    id: "5",
    name: "Sage Wrap Dress",
    category: "READY TO WEAR",
    price: "NPR 9,800",
    tag: "",
    image: I.modelGreen,
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "A relaxed wrap silhouette in sage green modal. Versatile, breathable and thoughtfully cut for real bodies.",
    sku: "AAU-SWD-005",
    stock: 12,
  },
  {
    id: "6",
    name: "Rust Linen Co-ord",
    category: "READY TO WEAR",
    price: "NPR 15,500",
    tag: "BESTSELLER",
    image: I.modelRed,
    sizes: ["S", "M", "L"],
    description:
      "Wide-leg trousers and a cropped blouse in washed rust linen. Relaxed tailoring with an editorial edge.",
    sku: "AAU-RLC-006",
    stock: 7,
  },
  {
    id: "7",
    name: "Dhaka Patchwork Jacket",
    category: "HERITAGE EDIT",
    price: "NPR 28,000",
    tag: "LIMITED",
    image: U + "1640923160720-35dddb6348ab?w=700&h=900&fit=crop&auto=format",
    sizes: ["S", "M", "L"],
    description:
      "A structured jacket in patchworked Dhaka fabric — each piece is unique. Traditional weave, contemporary tailoring.",
    sku: "AAU-DPJ-007",
    stock: 3,
  },
  {
    id: "8",
    name: "Nude Slip Dress",
    category: "EVENING WEAR",
    price: "NPR 11,200",
    tag: "",
    image: I.modelBeige,
    sizes: ["XS", "S", "M", "L"],
    description:
      "A minimal bias-cut slip in nude silk charmeuse. Effortless luxury for evenings and occasions.",
    sku: "AAU-NSD-008",
    stock: 6,
  },
  {
    id: "9",
    name: "Midnight Column Dress",
    category: "EVENING WEAR",
    price: "NPR 21,500",
    tag: "NEW",
    image: I.modelWD,
    sizes: ["XS", "S", "M", "L"],
    description:
      "A sculpted evening silhouette in midnight black with a clean neckline and fluid floor-length finish.",
    sku: "AAU-MCD-009",
    stock: 4,
  },
  {
    id: "10",
    name: "Ivory Atelier Jacket",
    category: "COUTURE",
    price: "NPR 32,000",
    tag: "LIMITED",
    image: I.couturDisp,
    sizes: ["S", "M", "L"],
    description:
      "An ivory statement jacket shaped by hand at the AAUJAR atelier, balancing precise tailoring with soft architectural volume.",
    sku: "AAU-IAJ-010",
    stock: 2,
  },
]

export function setCachedProducts(products: Product[]) {
  setCachedList(STORAGE_KEY, products)
}

export function getStoredProducts(): Product[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return DEMO_DATA_ENABLED ? DEFAULT_PRODUCTS : []

    const products: Product[] = JSON.parse(stored)
    if (DEMO_DATA_ENABLED && !localStorage.getItem(DEMO_PRODUCTS_MIGRATION_KEY)) {
      const demoProducts = DEFAULT_PRODUCTS.filter(
        (product) => product.id === "9" || product.id === "10",
      )
      const next = [
        ...products,
        ...demoProducts.filter(
          (product) => !products.some((current) => current.id === product.id),
        ),
      ]
      setCachedProducts(next)
      localStorage.setItem(DEMO_PRODUCTS_MIGRATION_KEY, "true")
      return next
    }
    return products
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_PRODUCTS : []
  }
}

export function fromApiProduct(item: Record<string, unknown>): Product {
  return {
    id: String(item._id),
    name: String(item.name ?? ""),
    category: String(item.category ?? ""),
    price: String(item.price ?? ""),
    tag: String(item.tag ?? ""),
    image: String(item.image ?? ""),
    sizes: Array.isArray(item.sizes) ? item.sizes.map(String) : [],
    description: String(item.description ?? ""),
    sku: String(item.sku ?? ""),
    stock: Number(item.stock ?? 0),
  }
}

const toApiProduct = (product: Product) => ({
  name: product.name,
  category: product.category,
  price: product.price,
  tag: product.tag,
  image: product.image,
  sizes: product.sizes,
  description: product.description,
  sku: product.sku,
  stock: product.stock,
})

const isApiId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id)

async function syncProducts(previous: Product[], next: Product[]) {
  const previousIds = new Set(previous.map((product) => product.id))
  const nextIds = new Set(next.map((product) => product.id))

  const saved = await Promise.all(
    next.map(async (product) => {
      if (!isApiId(product.id) || !previousIds.has(product.id)) {
        const response = await apiPost<Record<string, unknown>>(
          "/admin/products",
          toApiProduct(product),
        )
        return fromApiProduct(response.data)
      }
      if (isApiId(product.id) && previousIds.has(product.id)) {
        const response = await apiPatch<Record<string, unknown>>(
          `/admin/products/${product.id}`,
          toApiProduct(product),
        )
        return fromApiProduct(response.data)
      }
      return product
    }),
  )

  await Promise.all(
    previous
      .filter((product) => isApiId(product.id) && !nextIds.has(product.id))
      .map((product) => apiDelete(`/admin/products/${product.id}`)),
  )

  return saved
}




export function storeProducts(products: Product[]) {
  const previous = getStoredProducts()
  return syncProducts(previous, products).then((synced) => {
    setCachedProducts(synced)
    return synced
  })
}
