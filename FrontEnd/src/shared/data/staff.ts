import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-admin-staff"

export type StaffMember = {
  id: string
  name: string
  email: string
  phone: string
  role: "Admin" | "Staff"
  jobTitle: string
  status: "Active" | "Inactive"
  avatar: string
}

export type StaffDraft = StaffMember & { password?: string }

export function setCachedStaff(members: StaffMember[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members))
}

export function getStaff(): StaffMember[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored) as StaffMember[]
    const invalid =
      !Array.isArray(parsed) ||
      parsed.some((member) => !member.id || member.id === "undefined")
    return invalid ? [] : parsed
  } catch {
    return []
  }
}

export function fromApiStaff(item: Record<string, unknown>): StaffMember {
  return {
    id: String(item.id ?? item._id ?? ""),
    name: String(item.name ?? ""),
    email: String(item.email ?? ""),
    phone: String(item.phone ?? ""),
    role: item.role === "Admin" ? "Admin" : "Staff",
    jobTitle: String(item.jobTitle ?? ""),
    status: item.status === "Inactive" ? "Inactive" : "Active",
    avatar: String(item.avatar ?? ""),
  }
}

const toApiStaff = (member: StaffMember, password?: string) => ({
  name: member.name,
  email: member.email,
  phone: member.phone,
  role: member.role,
  jobTitle: member.jobTitle,
  status: member.status,
  avatar: member.avatar,
  ...(password ? { password } : {}),
})

const isApiId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id)

export async function createStaffRecord(member: StaffMember, password?: string) {
  const response = await apiPost<Record<string, unknown>>(
    "/admin/staff",
    toApiStaff(member, password),
  )
  const saved = fromApiStaff(response.data)
  const next = [saved, ...getStaff().filter((item) => item.id !== saved.id)]
  setCachedStaff(next)
  return { member: saved, temporaryPassword: response.temporaryPassword || "" }
}

export async function updateStaffRecord(member: StaffMember) {
  if (isApiId(member.id)) {
    await apiPatch(`/admin/staff/${member.id}`, toApiStaff(member))
  }
  const next = getStaff().map((item) =>
    item.id === member.id ? member : item,
  )
  setCachedStaff(next)
  return next
}

export async function deleteStaffRecord(id: string) {
  if (isApiId(id)) await apiDelete(`/admin/staff/${id}`)
  const next = getStaff().filter((item) => item.id !== id)
  setCachedStaff(next)
  return next
}
