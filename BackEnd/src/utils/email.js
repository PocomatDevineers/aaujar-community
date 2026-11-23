import nodemailer from "nodemailer";

let transporter;

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.MAIL_FROM,
  );
}

function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function emailConfigured() {
  return resendConfigured() || smtpConfigured();
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, text, html }) {
  if (resendConfigured()) {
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

  if (smtpConfigured()) {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    return "SMTP";
  }

  return null;
}

export async function sendPasswordResetEmail(to, token) {
  const siteUrl = (process.env.SITE_URL || "http://localhost:8444").replace(/\/$/, "");
  const resetUrl = `${siteUrl}/admin-reset-password?token=${encodeURIComponent(token)}`;

  return sendEmail({
    to,
    subject: "Reset your AAUJAR admin password",
    text: `Use this link to reset your AAUJAR admin password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `<p>Use this link to reset your AAUJAR admin password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, ignore this email.</p>`,
  });
}

export async function sendSubscriptionConfirmationEmail(
  to,
  confirmToken,
  unsubscribeToken,
  apiUrl,
) {
  const base = apiUrl.replace(/\/$/, "");
  const confirmUrl = `${base}/api/subscribers/confirm?token=${encodeURIComponent(confirmToken)}`;
  const unsubscribeUrl = `${base}/api/subscribers/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

  return sendEmail({
    to,
    subject: "Confirm your AAUJAR updates subscription",
    text: `Please confirm your AAUJAR updates subscription.\n\nConfirm: ${confirmUrl}\n\nUnsubscribe: ${unsubscribeUrl}\n\nThis link expires in 7 days. If you did not request this, ignore this email.`,
    html: `<p>Please confirm your AAUJAR updates subscription.</p><p><a href="${confirmUrl}">Confirm subscription</a></p><p>Changed your mind? <a href="${unsubscribeUrl}">Unsubscribe</a>.</p><p>This link expires in 7 days. If you did not request this, ignore this email.</p>`,
  });
}

export async function sendInquiryConfirmationEmail(to, token, apiUrl) {
  const base = apiUrl.replace(/\/$/, "");
  const confirmUrl = `${base}/api/inquiries/confirm?token=${encodeURIComponent(token)}`;

  return sendEmail({
    to,
    subject: "Confirm your AAUJAR enquiry",
    text: `Please confirm your enquiry so we can receive it.\n\nConfirm: ${confirmUrl}\n\nThis link expires in 30 minutes. If you did not send this enquiry, ignore this email.`,
    html: `<p>Please confirm your enquiry so we can receive it.</p><p><a href="${confirmUrl}">Confirm enquiry</a></p><p>This link expires in 30 minutes. If you did not send this enquiry, ignore this email.</p>`,
  });
}

export async function sendTestEmail(to) {
  return sendEmail({
    to,
    subject: "AAUJAR email test",
    text: "Email is configured correctly for AAUJAR password reset emails.",
    html: "<p>Email is configured correctly for AAUJAR password reset emails.</p>",
  });
}
