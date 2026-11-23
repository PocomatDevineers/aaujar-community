import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-subscribers"

export type Subscriber = {
  id: string
  email: string
  subscribedAt: string
  status: "Pending" | "Active" | "Unsubscribed"
}

export function setCachedSubscribers(subscribers: Subscriber[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subscribers))
}

export function getSubscribers(): Subscriber[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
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
  return { subscribers: getSubscribers(), result }
}

export async function updateSubscriberStatus(
  id: string,
  status: Subscriber["status"],
) {
  await apiPatch(`/admin/subscribers/${id}`, { status })
  const next = getSubscribers().map((subscriber) =>
    subscriber.id === id ? { ...subscriber, status } : subscriber,
  )
  setCachedSubscribers(next)
  return next
}

export async function deleteSubscriber(id: string) {
  await apiDelete(`/admin/subscribers/${id}`)
  const next = getSubscribers().filter((subscriber) => subscriber.id !== id)
  setCachedSubscribers(next)
  return next
}
