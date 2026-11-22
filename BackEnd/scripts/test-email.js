import nodemailer from "nodemailer";
import "../src/utils/env.js";

const required = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"];
const missing = required.filter(key => !process.env[key]);
if (missing.length) {
  console.error("Missing SMTP keys: " + missing.join(", "));
  process.exit(1);
}

const port = Number(process.env.SMTP_PORT);
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

try {
  await transporter.verify();
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.OWNER_EMAIL || process.env.MAIL_FROM,
    subject: "AAUJAR SMTP test",
    text: "SMTP is configured correctly for AAUJAR password reset emails.",
  });
  console.log("SMTP verified. Test email sent.");
} catch (error) {
  console.error("SMTP test failed:", error.message);
  process.exit(1);
}
