import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"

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

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: "1",
    name: "Ajita",
    email: "ajita@aaujarbyajita.com.np",
    phone: "+977 9800000000",
    role: "Admin",
    jobTitle: "Founder & Creative Director",
    status: "Active",
    avatar: "",
  },
  {
    id: "2",
    name: "Maya Gurung",
    email: "maya@aaujarbyajita.com.np",
    phone: "+977 9800000001",
    role: "Staff",
    jobTitle: "Studio Coordinator",
    status: "Active",
    avatar: "",
  },
  {
    id: "3",
    name: "Ritu Thapa",
    email: "ritu@aaujarbyajita.com.np",
    phone: "+977 9800000002",
    role: "Staff",
    jobTitle: "Admissions Coordinator",
    status: "Active",
    avatar: "",
  },
]

export function setCachedStaff(members: StaffMember[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members))
}

export function getStaff(): StaffMember[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : DEMO_DATA_ENABLED ? DEFAULT_STAFF : []
  } catch {
    return DEMO_DATA_ENABLED ? DEFAULT_STAFF : []
  }
}

export function fromApiStaff(item: Record<string, unknown>): StaffMember {
  return {
    id: String(item._id),
    name: String(item.name ?? ""),
    email: String(item.email ?? ""),
    phone: String(item.phone ?? ""),
    role: item.role === "Admin" ? "Admin" : "Staff",
    jobTitle: String(item.jobTitle ?? ""),
    status: item.status === "Inactive" ? "Inactive" : "Active",
    avatar: String(item.avatar ?? ""),
  }
}

const toApiStaff = (member: StaffMember) => ({
  name: member.name,
  email: member.email,
  phone: member.phone,
  role: member.role,
  jobTitle: member.jobTitle,
  status: member.status,
  avatar: member.avatar,
})

const isApiId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id)

export async function createStaffRecord(member: StaffMember) {
  const response = await apiPost<Record<string, unknown>>(
    "/admin/staff",
    toApiStaff(member),
  )
  const saved = fromApiStaff(response.data)
  const next = [saved, ...getStaff().filter((item) => item.id !== saved.id)]
  setCachedStaff(next)
  return { member: saved, temporaryPassword: response.temporaryPassword || "" }
}

async function syncStaff(previous: StaffMember[], next: StaffMember[]) {
  const previousIds = new Set(previous.map((member) => member.id))
  const nextIds = new Set(next.map((member) => member.id))
  await Promise.all([
    ...next
      .filter((member) => isApiId(member.id) && previousIds.has(member.id))
      .map((member) =>
        apiPatch(`/admin/staff/${member.id}`, toApiStaff(member)),
      ),
    ...previous
      .filter((member) => isApiId(member.id) && !nextIds.has(member.id))
      .map((member) => apiDelete(`/admin/staff/${member.id}`)),
  ])
}

export async function storeStaff(members: StaffMember[]) {
  const previous = getStaff()
  await syncStaff(previous, members)
  setCachedStaff(members)
}
