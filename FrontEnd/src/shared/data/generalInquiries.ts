import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-general-inquiries"
const DELETED_IDS_KEY = "aaujar-deleted-general-inquiry-ids"

export type GeneralInquiry = {
  id: string
  name: string
  email: string
  phone: string
  subject: string
  date: string
  status: "New" | "Reviewed" | "Completed" | "Cancelled"
  course: string
  educationalBackground: string
  portfolio: string
  motivation: string
  message: string
}

export function setCachedGeneralInquiries(inquiries: GeneralInquiry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(inquiries))
}

export function getGeneralInquiries(): GeneralInquiry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function fromApiGeneralInquiry(
  item: Record<string, unknown>,
): GeneralInquiry {
  return {
    id: String(item._id),
    name: String(item.name ?? ""),
    email: String(item.email ?? ""),
    phone: String(item.phone ?? ""),
    subject: String(item.subject ?? ""),
    date: String(item.date ?? ""),
    status: ["New", "Reviewed", "Completed", "Cancelled"].includes(
      String(item.status),
    )
      ? item.status as GeneralInquiry["status"]
      : "New",
    course: String(item.course ?? ""),
    educationalBackground: String(item.educationalBackground ?? ""),
    portfolio: String(item.portfolio ?? ""),
    motivation: String(item.motivation ?? ""),
    message: String(item.message ?? ""),
  }
}

export async function storeGeneralInquiry(inquiry: GeneralInquiry) {
  const response = await apiPost<Record<string, unknown>>(
    "/api/inquiries/general",
    {
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      course: inquiry.course,
      educationalBackground: inquiry.educationalBackground,
      portfolio: inquiry.portfolio,
      motivation: inquiry.motivation,
      message: inquiry.message,
    },
  )
  const saved = fromApiGeneralInquiry(response.data)
  const next = [
    saved,
    ...getGeneralInquiries().filter((item) => item.id !== saved.id),
  ]
  setCachedGeneralInquiries(next)
  return next
}

export function updateGeneralInquiryStatus(
  id: string,
  status: GeneralInquiry["status"],
) {
  const next = getGeneralInquiries().map((inquiry) =>
    inquiry.id === id ? { ...inquiry, status } : inquiry,
  )
  setCachedGeneralInquiries(next)
  const sync = apiPatch(`/admin/general-inquiries/${id}`, { status }).catch(
    (error) => console.error("Inquiry update failed:", error.message),
  )
  return { next, sync }
}

export function getDeletedGeneralInquiryIds(): string[] {
  try {
    const stored = localStorage.getItem(DELETED_IDS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function deleteGeneralInquiry(id: string) {
  const next = getGeneralInquiries().filter((inquiry) => inquiry.id !== id)
  const deletedIds = [...new Set([...getDeletedGeneralInquiryIds(), id])]
  setCachedGeneralInquiries(next)
  localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(deletedIds))
  const sync = apiDelete(`/admin/general-inquiries/${id}`).catch((error) =>
    console.error("Inquiry delete failed:", error.message),
  )
  return { next, sync }
}
