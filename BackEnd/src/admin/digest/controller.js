import ContentEvent from "./model.js";
import Subscriber from "../subscribers/model.js";
import { createMailingUnsubscribeToken } from "../../utils/mailingToken.js";
import {
  emailConfigured,
  sendSubscriberDigestEmail,
} from "../../utils/email.js";

function apiUrl() {
  const explicit = process.env.API_URL || process.env.API_BASE;
  if (explicit) return explicit.replace(/\/$/, "");
  const site = process.env.SITE_URL || "https://aaujarbyajita.com.np";
  return site.includes("localhost")
    ? "http://localhost:3001"
    : "https://aaujar-api.onrender.com";
}

export async function sendContentDigest(req, res) {
  const secret = process.env.DIGEST_SECRET;
  if (!secret) {
    return res.status(503).json({
      status: false,
      message: "Digest secret is not configured.",
    });
  }

  if (req.get("x-digest-secret") !== secret) {
    return res.status(401).json({ status: false, message: "Unauthorized." });
  }

  const events = await ContentEvent.find({ sentAt: null }).sort({ createdAt: 1 }).lean();
  if (!events.length) {
    return res.json({ status: true, result: "nothing_to_send", sent: 0 });
  }

  if (!emailConfigured()) {
    return res.status(503).json({
      status: false,
      message: "Email provider is not configured.",
    });
  }

  const subscribers = await Subscriber.find({ status: "Active" }).lean();
  const ids = events.map(event => event._id);

  if (!subscribers.length) {
    await ContentEvent.updateMany(
      { _id: { $in: ids } },
      { $set: { sentAt: new Date() } },
    );
    return res.json({ status: true, result: "no_subscribers", sent: 0 });
  }

  const max = Number(process.env.MAX_DIGEST_RECIPIENTS || 80);
  const recipients = subscribers.slice(0, Math.max(0, max));
  const items = events.map(event => ({
    type: event.type,
    title: event.title,
    url: event.url,
  }));
  const sentAt = new Date();
  let sent = 0;
  let failed = 0;

  for (const subscriber of recipients) {
    const token = createMailingUnsubscribeToken(subscriber._id);
    const unsubscribeUrl = `${apiUrl()}/api/subscribers/unsubscribe?token=${encodeURIComponent(token)}`;
    try {
      await sendSubscriberDigestEmail(subscriber.email, items, unsubscribeUrl);
      sent += 1;
    } catch (error) {
      failed += 1;
      console.error(`Digest send failed for ${subscriber.email}:`, error.message);
    }
  }

  await ContentEvent.updateMany({ _id: { $in: ids } }, { $set: { sentAt } });

  return res.json({
    status: true,
    result: "sent",
    sent,
    failed,
    events: items.length,
    recipients: recipients.length,
    skipped: Math.max(0, subscribers.length - recipients.length),
  });
}
