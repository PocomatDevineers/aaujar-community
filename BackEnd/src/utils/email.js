import nodemailer from "nodemailer";

let transporter;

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

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.MAIL_FROM);
}

export async function sendPasswordResetEmail(to, token) {
  const siteUrl = (process.env.SITE_URL || "http://localhost:8444").replace(/\/$/, "");
  const resetUrl = `${siteUrl}/admin-reset-password?token=${encodeURIComponent(token)}`;

  if (!emailConfigured()) return false;

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: "Reset your AAUJAR admin password",
    text: `Use this link to reset your AAUJAR admin password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `<p>Use this link to reset your AAUJAR admin password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, ignore this email.</p>`,
  });

  return true;
}
