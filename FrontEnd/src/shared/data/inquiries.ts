import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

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
  await apiPost<Record<string, unknown>>("/api/inquiries/product", {
    productId: inquiry.productId,
    productName: inquiry.productName,
    size: inquiry.size,
    customerName: inquiry.customerName,
    email: inquiry.email,
    phone: inquiry.phone,
    quantity: inquiry.quantity,
    message: inquiry.message,
    source: "shop",
  })
  return { result: "confirmation_sent" }
}

export async function updateProductInquiryStatus(
  id: string,
  status: ProductInquiry["status"],
) {
  await apiPatch(`/admin/product-inquiries/${id}`, { status })
}

export async function deleteProductInquiry(id: string) {
  await apiDelete(`/admin/product-inquiries/${id}`)
}
