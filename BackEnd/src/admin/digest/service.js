import ContentEvent from "./model.js";
import DigestState from "./stateModel.js";
import Subscriber from "../subscribers/model.js";
import { createMailingUnsubscribeToken } from "../../utils/mailingToken.js";
import { publicApiOrigin } from "../../utils/urls.js";
import {
  emailConfigured,
  sendDigestBroadcast,
  sendSubscriberDigestEmail,
} from "../../utils/email.js";
import {
  addSubscriberToSegment,
  broadcastConfigured,
} from "../../utils/resend.js";

const STATE_KEY = "content-digest";
const LOCK_MS = 5 * 60 * 1000;
const DEFAULT_INTERVAL_HOURS = 24;
const DEFAULT_MAX_RECIPIENTS = 150;
const DEFAULT_RETENTION_DAYS = 30;

function intervalMs() {
  const hours = Number(process.env.DIGEST_INTERVAL_HOURS || DEFAULT_INTERVAL_HOURS);
  const safeHours = Number.isFinite(hours) && hours > 0 ? hours : DEFAULT_INTERVAL_HOURS;
  return safeHours * 60 * 60 * 1000;
}

function recipientCap() {
  const max = Number(process.env.MAX_DIGEST_RECIPIENTS || DEFAULT_MAX_RECIPIENTS);
  return Number.isFinite(max) && max > 0 ? Math.floor(max) : DEFAULT_MAX_RECIPIENTS;
}

function retentionMs() {
  const days = Number(process.env.DIGEST_EVENT_RETENTION_DAYS || DEFAULT_RETENTION_DAYS);
  const safeDays = Number.isFinite(days) && days > 0 ? days : DEFAULT_RETENTION_DAYS;
  return safeDays * 24 * 60 * 60 * 1000;
}

function maxDate(...values) {
  const dates = values
    .filter(Boolean)
    .map((value) => (value instanceof Date ? value : new Date(value)))
    .filter((date) => !Number.isNaN(date.getTime()));
  if (!dates.length) return null;
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

function effectiveWatermark(subscriber, legacySentAt) {
  return maxDate(
    subscriber.lastDigestAt,
    legacySentAt,
    subscriber.confirmedAt,
    subscriber.subscribedAt,
  );
}

function pendingItems(subscriber, events, legacySentAt) {
  const watermark = effectiveWatermark(subscriber, legacySentAt);
  return events
    .filter((event) => !watermark || new Date(event.createdAt) > watermark)
    .map((event) => ({
      type: event.type,
      title: event.title,
      url: event.url,
    }));
}

async function pruneEvents(deliveredThrough, now) {
  const delivered = deliveredThrough ? deliveredThrough.getTime() : now.getTime();
  const cutoff = Math.min(
    now.getTime(),
    Math.max(now.getTime() - retentionMs(), delivered),
  );
  const result = await ContentEvent.deleteMany({
    createdAt: { $lt: new Date(cutoff) },
  });
  return result.deletedCount || 0;
}

async function pruneContentEvents(subscribers, legacySentAt, now) {
  const watermarks = subscribers
    .map((subscriber) => effectiveWatermark(subscriber, legacySentAt))
    .filter(Boolean);
  const deliveredThrough = watermarks.length
    ? new Date(Math.min(...watermarks.map((date) => date.getTime())))
    : null;
  return pruneEvents(deliveredThrough, now);
}

function itemsSince(events, watermark) {
  return events
    .filter((event) => !watermark || new Date(event.createdAt) > watermark)
    .map((event) => ({
      type: event.type,
      title: event.title,
      url: event.url,
    }));
}

async function syncPendingContacts(subscribers, now) {
  const pending = subscribers.filter((subscriber) => !subscriber.segmentSyncedAt);
  const syncedIds = [];
  let failed = 0;

  for (const subscriber of pending) {
    try {
      await addSubscriberToSegment(subscriber.email);
      syncedIds.push(subscriber._id);
    } catch (error) {
      failed += 1;
      console.error(
        `Resend contact sync failed for ${subscriber.email}:`,
        error.message,
      );
    }
  }

  if (syncedIds.length) {
    await Subscriber.updateMany(
      { _id: { $in: syncedIds } },
      { $set: { segmentSyncedAt: now } },
    );
  }

  return { pending: pending.length, synced: syncedIds.length, failed };
}

async function runBroadcastDigest(startedAt, state) {
  const subscribers = await Subscriber.find({ status: "Active" }).lean();
  const events = await ContentEvent.find({
    createdAt: { $lte: startedAt },
  })
    .sort({ createdAt: 1 })
    .lean();
  const legacySentAt = maxDate(
    ...events.filter((event) => event.sentAt).map((event) => event.sentAt),
  );
  const watermark = maxDate(
    state.lastSentAt ? new Date(state.lastSentAt) : null,
    legacySentAt,
  );

  const sync = await syncPendingContacts(subscribers, startedAt);
  const items = itemsSince(events, watermark);

  if (!items.length) {
    if (sync.failed > 0) {
      await DigestState.updateOne(
        { key: STATE_KEY },
        { $set: { pendingRetry: true } },
      );
    } else {
      await clearPendingRetry();
    }
    const deletedEvents = await pruneEvents(watermark, startedAt);
    return {
      status: true,
      result: "nothing_to_send",
      sent: 0,
      sync,
      deletedEvents,
    };
  }

  const broadcastId = await sendDigestBroadcast(items);
  await Subscriber.updateMany(
    { status: "Active" },
    { $set: { lastDigestAt: startedAt } },
  );
  await DigestState.updateOne(
    { key: STATE_KEY },
    { $set: { lastSentAt: startedAt, pendingRetry: sync.failed > 0 } },
  );
  const deletedEvents = await pruneEvents(startedAt, startedAt);

  return {
    status: true,
    result: "broadcast_sent",
    sent: subscribers.length,
    recipients: subscribers.length,
    broadcastId,
    sync,
    events: events.length,
    deletedEvents,
  };
}

async function acquireLock(now) {
  try {
    return await DigestState.findOneAndUpdate(
      {
        key: STATE_KEY,
        $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }],
      },
      {
        $set: {
          lockedUntil: new Date(now.getTime() + LOCK_MS),
          lastAttemptAt: now,
        },
        $setOnInsert: { lastSentAt: null, pendingRetry: false },
      },
      { upsert: true, new: true },
    );
  } catch (error) {
    if (error?.code === 11000) return null;
    throw error;
  }
}

async function releaseLock() {
  await DigestState.updateOne(
    { key: STATE_KEY },
    { $set: { lockedUntil: null } },
  );
}

async function clearPendingRetry() {
  await DigestState.updateOne(
    { key: STATE_KEY },
    { $set: { pendingRetry: false } },
  );
}

export async function runDigest({ force = false } = {}) {
  if (!emailConfigured()) {
    return { status: false, result: "email_not_configured", sent: 0 };
  }

  const startedAt = new Date();
  const state = await acquireLock(startedAt);
  if (!state) {
    return { status: true, result: "already_running", sent: 0 };
  }

  try {
    const lastSentAt = state.lastSentAt ? new Date(state.lastSentAt) : null;
    if (
      !force &&
      !state.pendingRetry &&
      lastSentAt &&
      startedAt.getTime() - lastSentAt.getTime() < intervalMs()
    ) {
      return { status: true, result: "not_due", sent: 0 };
    }

    if (broadcastConfigured()) {
      return await runBroadcastDigest(startedAt, state);
    }

    const subscribers = await Subscriber.find({ status: "Active" }).lean();
    const events = await ContentEvent.find({
      createdAt: { $lte: startedAt },
    })
      .sort({ createdAt: 1 })
      .lean();
    const legacySentAt = maxDate(
      ...events.filter((event) => event.sentAt).map((event) => event.sentAt),
    );
    if (!events.length) {
      await clearPendingRetry();
      const deletedEvents = await pruneContentEvents(subscribers, legacySentAt, startedAt);
      return { status: true, result: "nothing_to_send", sent: 0, deletedEvents };
    }

    const eligible = subscribers
      .map((subscriber) => ({
        subscriber,
        items: pendingItems(subscriber, events, legacySentAt),
      }))
      .filter((entry) => entry.items.length > 0);

    if (!eligible.length) {
      await clearPendingRetry();
      const deletedEvents = await pruneContentEvents(subscribers, legacySentAt, startedAt);
      return { status: true, result: "nothing_to_send", sent: 0, deletedEvents };
    }

    const cap = recipientCap();
    const recipients = eligible.slice(0, cap);
    const skipped = eligible.length - recipients.length;
    const deliveredIds = [];
    const failedIds = [];
    let sent = 0;
    let failed = 0;

    for (const { subscriber, items } of recipients) {
      const token = createMailingUnsubscribeToken(subscriber._id);
      const unsubscribeUrl = `${publicApiOrigin()}/api/subscribers/unsubscribe?token=${encodeURIComponent(token)}`;
      try {
        await sendSubscriberDigestEmail(subscriber.email, items, unsubscribeUrl);
        sent += 1;
        deliveredIds.push(subscriber._id);
        subscriber.lastDigestAt = startedAt;
      } catch (error) {
        failed += 1;
        failedIds.push(subscriber._id);
        console.error(`Digest send failed for ${subscriber.email}:`, error.message);
      }
    }

    if (deliveredIds.length) {
      await Subscriber.updateMany(
        { _id: { $in: deliveredIds } },
        { $set: { lastDigestAt: startedAt } },
      );
    }

    const stateUpdate = { $set: { pendingRetry: failed > 0 || skipped > 0 } };
    if (!failed && !skipped) {
      stateUpdate.$set.lastSentAt = startedAt;
    }
    await DigestState.updateOne({ key: STATE_KEY }, stateUpdate);
    const deletedEvents = await pruneContentEvents(subscribers, legacySentAt, startedAt);

    return {
      status: true,
      result: "sent",
      sent,
      failed,
      failedIds: failedIds.map(String),
      events: events.length,
      recipients: recipients.length,
      skipped,
      deletedEvents,
    };
  } finally {
    await releaseLock();
  }
}

export async function tryDigestCatchUp() {
  if (!process.env.DIGEST_SECRET || !emailConfigured()) return;

  try {
    const result = await runDigest({ force: false });
    if (
      result.result !== "nothing_to_send" &&
      result.result !== "not_due" &&
      result.result !== "already_running"
    ) {
      console.info("Digest catch-up:", result);
    }
  } catch (error) {
    console.error("Digest catch-up failed:", error.message);
  }
}
