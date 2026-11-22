import { apiDelete, apiPatch, apiPost } from "@/shared/utils/api"

const STORAGE_KEY = "aaujar-subscribers"

export type Subscriber = {
  id: string
  email: string
  subscribedAt: string
  status: "Active" | "Unsubscribed"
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
    status: item.status === "Unsubscribed" ? "Unsubscribed" : "Active",
  }
}

export async function subscribeEmail(email: string) {
  const response = await apiPost<Record<string, unknown>>("/api/subscribers", {
    email,
  })
  const subscriber = fromApiSubscriber(response.data)
  const result =
    response.result === "duplicate" || response.result === "reactivated"
      ? response.result
      : "new"
  const subscribers = [
    subscriber,
    ...getSubscribers().filter((item) => item.email !== subscriber.email),
  ]
  setCachedSubscribers(subscribers)
  return { subscribers, result }
}

export function updateSubscriberStatus(
  id: string,
  status: Subscriber["status"],
) {
  const next = getSubscribers().map((subscriber) =>
    subscriber.id === id ? { ...subscriber, status } : subscriber,
  )
  setCachedSubscribers(next)
  const sync = apiPatch(`/admin/subscribers/${id}`, { status }).catch((error) =>
    console.error("Subscriber update failed:", error.message),
  )
  return { next, sync }
}

export function deleteSubscriber(id: string) {
  const next = getSubscribers().filter((subscriber) => subscriber.id !== id)
  setCachedSubscribers(next)
  const sync = apiDelete(`/admin/subscribers/${id}`).catch((error) =>
    console.error("Subscriber delete failed:", error.message),
  )
  return { next, sync }
}
