import "../src/utils/env.js";
import { emailConfigured, sendTestEmail } from "../src/utils/email.js";

if (!emailConfigured()) {
  console.error(
    "No email provider configured. Set RESEND_API_KEY and EMAIL_FROM, or SMTP_HOST/SMTP_USER/SMTP_PASS/MAIL_FROM.",
  );
  process.exit(1);
}

const recipient =
  process.env.OWNER_EMAIL || process.env.EMAIL_FROM || process.env.MAIL_FROM;

try {
  const provider = await sendTestEmail(recipient);
  console.log(`${provider} verified. Test email sent to ${recipient}.`);
} catch (error) {
  console.error("Email test failed:", error.message);
  process.exit(1);
}
