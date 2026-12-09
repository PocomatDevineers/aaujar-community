import EmptyState from "@/shared/components/EmptyState"
import Pagination from "@/shared/components/Pagination"
import { type Subscriber } from "@/shared/data/subscribers"
import { useAdmin } from "@/admin/context/AdminContext"
import { formatDateTime } from "@/shared/utils/date"

export default function SubscribersView() {
  const {
    subscribers,
    exportSubscribers,
    subscriberSearch,
    setSubscriberSearch,
    setSubscriberPage,
    subscriberStatusFilter,
    setSubscriberStatusFilter,
    subscriberSort,
    setSubscriberSort,
    filteredSubscribers,
    visibleSubscribers,
    subscriberPages,
    currentSubscriberPage,
    changeSubscriberStatus,
    setPendingDeletion,
    removeSubscriber,
    sendSubscriberDigest,
    busyAction,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-stats" aria-label="Subscriber overview">
        {[
          {
            value: subscribers.length,
            label: "Total subscribers",
            note: "All recorded emails",
          },
          {
            value: subscribers.filter(
              (subscriber) => subscriber.status === "Active",
            ).length,
            label: "Active",
            note: "Receiving updates",
          },
          {
            value: subscribers.filter(
              (subscriber) => subscriber.status === "Pending",
            ).length,
            label: "Pending",
            note: "Awaiting confirmation",
          },
          {
            value: subscribers.filter(
              (subscriber) => subscriber.status === "Unsubscribed",
            ).length,
            label: "Unsubscribed",
            note: "No longer active",
          },
          {
            value: subscribers.filter((subscriber) => {
              const date = new Date(subscriber.subscribedAt)
              const now = new Date()
              return (
                date.getMonth() === now.getMonth() &&
                date.getFullYear() === now.getFullYear()
              )
            }).length,
            label: "This month",
            note: "Recent sign-ups",
          },
        ].map((stat, index) => (
          <article key={stat.label} className="admin-stat-card">
            <span>0{index + 1}</span>
            <strong>{stat.value}</strong>
            <h2>{stat.label}</h2>
            <p>{stat.note}</p>
          </article>
        ))}
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">AUDIENCE</p>
            <h2>Website subscribers</h2>
          </div>
          <div className="admin-heading-actions">
            <button
              type="button"
              onClick={() => sendSubscriberDigest()}
              disabled={Boolean(busyAction)}
              title="Send a digest of new content to all active subscribers"
            >
              {busyAction === "sendSubscriberDigest"
                ? "SENDING…"
                : "SEND DIGEST"}
            </button>
            <button
              type="button"
              onClick={exportSubscribers}
              disabled={!subscribers.length || Boolean(busyAction)}
              title="Export subscribers as CSV"
            >
              {busyAction === "exportSubscribers"
                ? "EXPORTING…"
                : "EXPORT CSV ↓"}
            </button>
          </div>
        </div>
        <div className="admin-list-tools">
          <div className="collection-search">
            <input
              value={subscriberSearch}
              onChange={(event) => {
                setSubscriberSearch(event.target.value)
                setSubscriberPage(1)
              }}
              placeholder="Search subscriber email..."
              aria-label="Search subscribers"
            />
            {subscriberSearch && (
              <button
                type="button"
                onClick={() => setSubscriberSearch("")}
                title="Clear subscriber search"
                aria-label="Clear subscriber search"
              >
                ×
              </button>
            )}
          </div>
          <select
            value={subscriberStatusFilter}
            onChange={(event) => {
              setSubscriberStatusFilter(event.target.value)
              setSubscriberPage(1)
            }}
            aria-label="Filter subscribers by status"
          >
            <option value="ALL">All statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Unsubscribed">Unsubscribed</option>
          </select>
          <select
            value={subscriberSort}
            onChange={(event) => {
              setSubscriberSort(event.target.value)
              setSubscriberPage(1)
            }}
            aria-label="Sort subscribers"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="status">Status</option>
            <option value="email">Email</option>
          </select>
          <span>{filteredSubscribers.length} RESULTS</span>
        </div>
        {filteredSubscribers.length === 0 ? (
          <EmptyState
            label="NO SUBSCRIBERS FOUND"
            title={
              subscribers.length
                ? "No subscribers match these filters."
                : "Your subscriber list is empty."
            }
            message={
              subscribers.length
                ? "Try another email or status filter."
                : "Emails submitted through the website footer will appear here."
            }
            actionLabel={subscribers.length ? "CLEAR FILTERS" : undefined}
            onAction={
              subscribers.length
                ? () => {
                    setSubscriberSearch("")
                    setSubscriberStatusFilter("ALL")
                    setSubscriberPage(1)
                  }
                : undefined
            }
          />
        ) : (
          <div className="admin-subscriber-table">
            <div className="admin-subscriber-head">
              <span>Email</span>
              <span>Subscribed</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            {visibleSubscribers.map((subscriber) => (
              <article key={subscriber.id}>
                <div>
                  <span className="admin-avatar">
                    {subscriber.email.charAt(0).toUpperCase()}
                  </span>
                  <strong>{subscriber.email}</strong>
                </div>
                <time>
                  {formatDateTime(subscriber.subscribedAt)}
                </time>
                <select
                  value={subscriber.status}
                  disabled={Boolean(busyAction)}
                  title={`Change status for ${subscriber.email}`}
                  aria-label={`Status for ${subscriber.email}`}
                  onChange={(event) =>
                    changeSubscriberStatus(
                      subscriber,
                      event.target.value as Subscriber["status"],
                    )
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Unsubscribed">Unsubscribed</option>
                </select>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${subscriber.email}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${subscriber.email}?`,
                      message:
                        "This subscriber will be permanently removed from the local subscriber list.",
                      onConfirm: () => removeSubscriber(subscriber),
                    })
                  }
                >
                  DELETE
                </button>
              </article>
            ))}
          </div>
        )}
        <Pagination
          currentPage={currentSubscriberPage}
          totalPages={subscriberPages}
          onPageChange={setSubscriberPage}
        />
      </section>
    </div>
  )
}
