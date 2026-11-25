import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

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
  return {
    member: fromApiStaff(response.data),
    temporaryPassword: response.temporaryPassword || "",
  }
}

export async function updateStaffRecord(member: StaffMember) {
  if (isApiId(member.id)) {
    await apiPatch(`/admin/staff/${member.id}`, toApiStaff(member))
  }
}

export async function deleteStaffRecord(id: string) {
  if (isApiId(id)) await apiDelete(`/admin/staff/${id}`)
}
