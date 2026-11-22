import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-product-inquiries"

export type ProductInquiry = {
  id: string
  productId: string
  productName: string
  size: string
  customerName: string
  email: string
  phone: string
  quantity: number
  message: string
  date: string
  status: "New" | "Reviewed" | "Completed" | "Cancelled"
}

export function setCachedProductInquiries(inquiries: ProductInquiry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(inquiries))
}

export function getProductInquiries(): ProductInquiry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function fromApiProductInquiry(
  item: Record<string, unknown>,
): ProductInquiry {
  return {
    id: String(item._id),
    productId: String(item.productId ?? ""),
    productName: String(item.productName ?? ""),
    size: String(item.size ?? ""),
    customerName: String(item.customerName ?? ""),
    email: String(item.email ?? ""),
    phone: String(item.phone ?? ""),
    quantity: Number(item.quantity ?? 1),
    message: String(item.message ?? ""),
    date: String(item.date ?? ""),
    status: ["New", "Reviewed", "Completed", "Cancelled"].includes(
      String(item.status),
    )
      ? item.status as ProductInquiry["status"]
      : "New",
  }
}

export async function storeProductInquiry(inquiry: ProductInquiry) {
  const response = await apiPost<Record<string, unknown>>(
    "/api/inquiries/product",
    {
      productId: inquiry.productId,
      productName: inquiry.productName,
      size: inquiry.size,
      customerName: inquiry.customerName,
      email: inquiry.email,
      phone: inquiry.phone,
      quantity: inquiry.quantity,
      message: inquiry.message,
    },
  )
  const saved = fromApiProductInquiry(response.data)
  const next = [
    saved,
    ...getProductInquiries().filter((item) => item.id !== saved.id),
  ]
  setCachedProductInquiries(next)
  return next
}

export function updateProductInquiryStatus(
  id: string,
  status: ProductInquiry["status"],
) {
  const next = getProductInquiries().map((inquiry) =>
    inquiry.id === id ? { ...inquiry, status } : inquiry,
  )
  setCachedProductInquiries(next)
  const sync = apiPatch(`/admin/product-inquiries/${id}`, { status }).catch(
    (error) => console.error("Inquiry update failed:", error.message),
  )
  return { next, sync }
}

export function deleteProductInquiry(id: string) {
  const next = getProductInquiries().filter((inquiry) => inquiry.id !== id)
  setCachedProductInquiries(next)
  const sync = apiDelete(`/admin/product-inquiries/${id}`).catch((error) =>
    console.error("Inquiry delete failed:", error.message),
  )
  return { next, sync }
}
