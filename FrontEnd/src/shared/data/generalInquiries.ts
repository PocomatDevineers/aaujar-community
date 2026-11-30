import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

export type GeneralInquiry = {
  id: string
  source: "contact" | "admission"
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

function sourceFromApi(item: Record<string, unknown>): GeneralInquiry["source"] {
  if (item.source === "admission" || item.source === "contact") return item.source
  const hasCourseDetails =
    String(item.course ?? "").trim() || String(item.educationalBackground ?? "").trim()
  return hasCourseDetails ? "admission" : "contact"
}

export function fromApiGeneralInquiry(
  item: Record<string, unknown>,
): GeneralInquiry {
  return {
    id: String(item._id),
    source: sourceFromApi(item),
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
  await apiPost<Record<string, unknown>>("/api/inquiries/general", {
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    subject: inquiry.subject,
    course: inquiry.course,
    educationalBackground: inquiry.educationalBackground,
    portfolio: inquiry.portfolio,
    motivation: inquiry.motivation,
    message: inquiry.message,
    source: inquiry.source,
  })
  return { result: "confirmation_sent" }
}

export async function updateGeneralInquiryStatus(
  id: string,
  status: GeneralInquiry["status"],
) {
  await apiPatch(`/admin/general-inquiries/${id}`, { status })
}

export async function deleteGeneralInquiry(id: string) {
  await apiDelete(`/admin/general-inquiries/${id}`)
}
