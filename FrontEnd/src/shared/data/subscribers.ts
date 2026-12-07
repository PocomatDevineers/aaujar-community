import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

export type Subscriber = {
  id: string
  email: string
  subscribedAt: string
  status: "Pending" | "Active" | "Unsubscribed"
}

export function fromApiSubscriber(item: Record<string, unknown>): Subscriber {
  return {
    id: String(item._id),
    email: String(item.email ?? ""),
    subscribedAt: String(item.subscribedAt ?? new Date().toISOString()),
    status:
      item.status === "Pending" || item.status === "Unsubscribed"
        ? item.status
        : "Active",
  }
}

export async function subscribeEmail(email: string) {
  const response = await apiPost<Record<string, unknown>>("/api/subscribers", {
    email,
  })
  const result =
    response.result === "already_subscribed" || response.result === "confirmation_sent"
      ? response.result
      : "confirmation_sent"
  return { result }
}

export async function updateSubscriberStatus(
  id: string,
  status: Subscriber["status"],
) {
  await apiPatch(`/admin/subscribers/${id}`, { status })
}

export async function sendDigestNow() {
  return apiPost<{
    sent: number
    broadcastId?: string
    lastSentAt?: string
  }>("/admin/digest/send", {})
}

export async function deleteSubscriber(id: string) {
  await apiDelete(`/admin/subscribers/${id}`)
}
