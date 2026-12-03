import { renderEmailTemplate } from "./emailTemplate.js";
import { sendBroadcast } from "./resend.js";

function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function emailConfigured() {
  return resendConfigured();
}

function envFlag(name, fallback = false) {
  const value = process.env[name];
  if (value == null || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).trim().toLowerCase());
}

export function ownerAlertsEnabled() {
  return envFlag("EMAIL_OWNER_ALERTS", false);
}

export function statusUpdatesEnabled() {
  return envFlag("EMAIL_STATUS_UPDATES", false);
}

function siteUrl() {
  return (process.env.SITE_URL || "https://aaujarbyajita.com.np").replace(/\/$/, "");
}

async function sendEmail({ to, subject, text, html }) {
  if (!resendConfigured()) return null;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend returned ${response.status}: ${detail}`);
  }

  return "Resend";
}

export async function sendEmailQuietly(send) {
  if (!emailConfigured()) return null;
  try {
    return await send();
  } catch (error) {
    console.error("Email send failed:", error.message);
    return null;
  }
}

function inquiryRows(inquiry) {
  const fields = [
    ["Name", inquiry.customerName || inquiry.name],
    ["Email", inquiry.email],
    ["Phone", inquiry.phone],
    ["Product", inquiry.productName],
    ["Size", inquiry.size],
    ["Quantity", inquiry.quantity],
    ["Subject", inquiry.subject],
    ["Course", inquiry.course],
    ["Background", inquiry.educationalBackground],
    ["Portfolio", inquiry.portfolio],
    ["Motivation", inquiry.motivation],
    ["Message", inquiry.message],
  ];
  return fields
    .filter(([, value]) => value != null && value !== "")
    .map(([label, value]) => ({ label, value: String(value) }));
}

function inquiryLabel(inquiry) {
  if (inquiry.productName) return "New product quote";
  if (inquiry.source === "admission") return "New admission enquiry";
  if (inquiry.course || inquiry.educationalBackground) return "New admission enquiry";
  return "New contact enquiry";
}

export async function sendOwnerInquiryEmail(inquiry, kind = "general") {
  if (!ownerAlertsEnabled()) return null;

  const to = process.env.OWNER_EMAIL || process.env.EMAIL_FROM;
  if (!to) return null;

  const title = inquiryLabel({ ...inquiry, source: inquiry.source || kind });
  const name = inquiry.customerName || inquiry.name || "A visitor";
  const mail = renderEmailTemplate({
    preheader: `${title} from ${name}`,
    eyebrow: "Enquiry received",
    title,
    intro: [
      `${name} confirmed their enquiry. Here are the details so you can follow up from the admin panel.`,
    ],
    rows: inquiryRows(inquiry),
    action: { label: "Open admin panel", url: `${siteUrl()}/admin` },
    siteUrl: siteUrl(),
  });

  return sendEmail({ to, subject: `${title}: ${name}`, ...mail });
}

const STATUS_COPY = {
  Reviewed: {
    intro: "We have looked through your enquiry and our team is reviewing the details. We will contact you soon with the next steps.",
    note: "No action is needed from you right now. Thank you for your patience.",
  },
  Completed: {
    intro: "Good news — your enquiry has been completed. Thank you for choosing AAUJAR by Ajita.",
    note: "If you need anything else, simply reply to this email or contact the studio.",
  },
  Cancelled: {
    intro: "Your enquiry has been closed. We are sorry we could not take this further this time.",
    note: "If this was unexpected or you still need help, reply to this email and we will be glad to assist.",
  },
};

export async function sendInquiryStatusEmail(to, inquiry, status) {
  if (!statusUpdatesEnabled()) return null;

  const copy = STATUS_COPY[status];
  if (!copy || !to) return null;

  const name = inquiry.customerName || inquiry.name || "there";
  const reference = inquiry.productName || inquiry.subject || inquiry.course || "your enquiry";
  const mail = renderEmailTemplate({
    preheader: `Your AAUJAR enquiry is now ${status.toLowerCase()}`,
    eyebrow: "Enquiry update",
    title: `Your enquiry is now ${status.toLowerCase()}`,
    intro: [`Namaste ${name},`, copy.intro],
    rows: [
      { label: "Status", value: status },
      { label: "Reference", value: reference },
    ],
    note: copy.note,
    action: { label: "Visit the studio", url: siteUrl() },
    siteUrl: siteUrl(),
  });

  return sendEmail({
    to,
    subject: `Your AAUJAR enquiry is now ${status.toLowerCase()}`,
    ...mail,
  });
}

const DIGEST_SUBJECT = "What's new at AAUJAR";
const RESEND_UNSUBSCRIBE_PLACEHOLDER = "{{{RESEND_UNSUBSCRIBE_URL}}}";

function buildDigestMail(items, unsubscribeUrl) {
  return renderEmailTemplate({
    preheader: "Fresh work, products and studio moments from AAUJAR",
    eyebrow: "From the studio",
    title: "What's new at AAUJAR",
    intro: [
      "A little note from our studio in Pokhara. Here is everything we have added since our last update.",
    ],
    rows: items.map(item => ({
      label: item.type,
      value: `${item.title}${item.url ? `\n${item.url}` : ""}`,
    })),
    note: "Every piece is made with care by our students and mentors. We would love to see you at the studio.",
    action: { label: "Explore AAUJAR", url: siteUrl() },
    siteUrl: siteUrl(),
    unsubscribeUrl,
  });
}

export async function sendSubscriberDigestEmail(to, items, unsubscribeUrl) {
  if (!to || !items.length) return null;

  const mail = buildDigestMail(items, unsubscribeUrl);
  return sendEmail({ to, subject: DIGEST_SUBJECT, ...mail });
}

export async function sendDigestBroadcast(items) {
  if (!items.length) return null;

  const mail = buildDigestMail(items, RESEND_UNSUBSCRIBE_PLACEHOLDER);
  return sendBroadcast({ subject: DIGEST_SUBJECT, ...mail });
}

export async function sendPasswordResetEmail(to, token) {
  const resetUrl = `${siteUrl()}/admin-reset-password?token=${encodeURIComponent(token)}`;
  const mail = renderEmailTemplate({
    preheader: "Your AAUJAR password reset link",
    eyebrow: "Account security",
    title: "Reset your admin password",
    intro: [
      "Use the button below to choose a new password for your AAUJAR admin account.",
      "This link expires in 30 minutes. If you did not request it, you can safely ignore this email.",
    ],
    action: { label: "Reset password", url: resetUrl },
    siteUrl: siteUrl(),
  });

  return sendEmail({ to, subject: "Reset your AAUJAR admin password", ...mail });
}

export async function sendSubscriptionConfirmationEmail(
  to,
  confirmToken,
  unsubscribeToken,
  apiUrl,
) {
  const base = String(apiUrl || siteUrl()).replace(/\/$/, "");
  const confirmUrl = `${base}/api/subscribers/confirm?token=${encodeURIComponent(confirmToken)}`;
  const unsubscribeUrl = `${base}/api/subscribers/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  const mail = renderEmailTemplate({
    preheader: "Please confirm your AAUJAR updates subscription",
    eyebrow: "Almost there",
    title: "Confirm your studio updates",
    intro: [
      "Thank you for subscribing to AAUJAR by Ajita. Confirm your subscription to receive occasional notes about new work, collections and studio stories.",
      "This link expires in 7 days. If you did not request it, ignore this email.",
    ],
    action: { label: "Confirm subscription", url: confirmUrl },
    siteUrl: siteUrl(),
    unsubscribeUrl,
  });

  return sendEmail({ to, subject: "Confirm your AAUJAR updates subscription", ...mail });
}

export async function sendInquiryConfirmationEmail(to, token, apiUrl) {
  const base = String(apiUrl || siteUrl()).replace(/\/$/, "");
  const confirmUrl = `${base}/api/inquiries/confirm?token=${encodeURIComponent(token)}`;
  const mail = renderEmailTemplate({
    preheader: "Please confirm your AAUJAR enquiry",
    eyebrow: "One more step",
    title: "Confirm your enquiry",
    intro: [
      "Thank you for reaching out to AAUJAR by Ajita. Please confirm your enquiry so our team can receive it and respond to you.",
      "This link expires in 30 minutes. If you did not send this enquiry, ignore this email.",
    ],
    action: { label: "Confirm enquiry", url: confirmUrl },
    siteUrl: siteUrl(),
  });

  return sendEmail({ to, subject: "Confirm your AAUJAR enquiry", ...mail });
}

export async function sendTestEmail(to) {
  const mail = renderEmailTemplate({
    preheader: "AAUJAR email test",
    eyebrow: "Test message",
    title: "Email is configured",
    intro: [
      "This branded test message confirms that AAUJAR by Ajita can send email through the configured provider.",
    ],
    action: { label: "Visit the studio", url: siteUrl() },
    siteUrl: siteUrl(),
  });

  return sendEmail({ to, subject: "AAUJAR email test", ...mail });
}
