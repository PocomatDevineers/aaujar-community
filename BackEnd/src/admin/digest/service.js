import ContentEvent from "./model.js";
import DigestState from "./stateModel.js";
import Subscriber from "../subscribers/model.js";
import { addSubscriberToSegment, broadcastConfigured } from "../../utils/resend.js";
import { emailConfigured, sendDigestBroadcast } from "../../utils/email.js";

const STATE_KEY = "content-digest";
const DEFAULT_INTERVAL_HOURS = 24;

function envFlag(name) {
  return ["1", "true", "yes", "on"].includes(
    String(process.env[name] || "").trim().toLowerCase(),
  );
}

function senderDomain() {
  const from = String(process.env.EMAIL_FROM || "").trim();
  const at = from.lastIndexOf("@");
  return at === -1 ? "" : from.slice(at + 1).toLowerCase();
}

function intervalMs() {
  const hours = Number(process.env.DIGEST_INTERVAL_HOURS || DEFAULT_INTERVAL_HOURS);
  const safeHours = Number.isFinite(hours) && hours > 0 ? hours : DEFAULT_INTERVAL_HOURS;
  return safeHours * 60 * 60 * 1000;
}

async function syncActiveContacts(now) {
  const pending = await Subscriber.find({
    status: "Active",
    segmentSyncedAt: null,
  })
    .select("_id email")
    .lean();

  if (!pending.length) return;

  const syncedIds = [];
  for (const subscriber of pending) {
    try {
      await addSubscriberToSegment(subscriber.email);
      syncedIds.push(subscriber._id);
    } catch (error) {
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
}

export async function sendManualDigest() {
  const dryRun = envFlag("DIGEST_DRY_RUN");

  if (!dryRun) {
    if (!emailConfigured()) {
      return {
        ok: false,
        code: "email_not_configured",
        message: "Email provider is not configured.",
      };
    }

    if (!broadcastConfigured()) {
      return {
        ok: false,
        code: "broadcast_not_configured",
        message: "Resend broadcast is not configured. Set RESEND_SEGMENT_ID.",
      };
    }

    if (senderDomain() === "resend.dev") {
      return {
        ok: false,
        code: "broadcast_not_configured",
        message:
          "Broadcasts cannot be sent from resend.dev. Verify a domain in Resend and set EMAIL_FROM to an address on that domain.",
      };
    }
  }

  const now = new Date();
  const state = await DigestState.findOne({ key: STATE_KEY }).lean();
  const lastSentAt = state?.lastSentAt ? new Date(state.lastSentAt) : null;

  if (lastSentAt) {
    const elapsed = now.getTime() - lastSentAt.getTime();
    const wait = intervalMs();
    if (elapsed < wait) {
      const hoursLeft = Math.ceil((wait - elapsed) / (60 * 60 * 1000));
      return {
        ok: false,
        code: "too_soon",
        message: `The digest can only be sent once every ${Math.round(
          wait / (60 * 60 * 1000),
        )} hours. Try again in about ${hoursLeft} hour(s).`,
        lastSentAt,
      };
    }
  }

  const events = await ContentEvent.find(
    lastSentAt ? { createdAt: { $gt: lastSentAt } } : {},
  )
    .sort({ createdAt: 1 })
    .lean();

  if (!events.length) {
    return {
      ok: false,
      code: "nothing_new",
      message: "There is no new content since the last digest.",
      lastSentAt,
    };
  }

  if (!dryRun) {
    await syncActiveContacts(now);
  }

  const items = events.map((event) => ({
    type: event.type,
    title: event.title,
    url: event.url,
  }));

  let broadcastId = null;
  if (dryRun) {
    console.info(
      `[digest dry-run] would broadcast ${items.length} item(s):`,
      items.map((item) => item.title).join(", "),
    );
  } else {
    broadcastId = await sendDigestBroadcast(items);
  }

  await ContentEvent.deleteMany({ _id: { $in: events.map((event) => event._id) } });
  await DigestState.updateOne(
    { key: STATE_KEY },
    {
      $set: {
        lastSentAt: now,
        lastAttemptAt: now,
        pendingRetry: false,
      },
    },
    { upsert: true },
  );

  return {
    ok: true,
    result: dryRun ? "dry_run" : "broadcast_sent",
    broadcastId,
    sent: items.length,
    lastSentAt: now,
  };
}
