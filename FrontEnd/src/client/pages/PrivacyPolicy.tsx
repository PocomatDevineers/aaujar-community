import { Link } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"

const SECTIONS = [
  {
    title: "Information we collect",
    body: [
      "When you contact us, apply for admission, request a quote, or subscribe to updates, we collect the details you choose to provide, such as your name, email address, phone number, course or product interest, and the content of your message.",
      "Our forms also include a hidden anti-spam field and basic rate limiting. These measures help protect the website from automated abuse.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "We use your information to respond to inquiries, process admission and product requests, send confirmation emails, and share studio updates when you have asked to receive them.",
      "We do not sell your personal information.",
    ],
  },
  {
    title: "Cookies and local storage",
    body: [
      "Admin authentication uses essential cookies to keep staff sessions secure. The public website uses local storage for preferences such as theme selection and saved product wishlists.",
      "If analytics is enabled, non-essential tracking will only run after you accept it in the cookie consent banner.",
    ],
  },
  {
    title: "Email and confirmation links",
    body: [
      "Inquiry and subscription confirmations are sent by email. Confirmation links expire automatically, and unsubscribing removes your address from future update emails.",
    ],
  },
  {
    title: "Data retention and security",
    body: [
      "We keep information only as long as needed for the purpose it was collected, or as required by law. Access to admin records is restricted to authorized staff.",
      "No system is completely secure, but we use HTTPS, secure cookies, and server-side validation to reduce risk.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You may ask us to access, correct, or delete the personal information you submitted through this website. You can unsubscribe from updates at any time using the link in an email.",
    ],
  },
]

export default function PrivacyPolicy() {
  const { settings } = useSiteData()
  const contactEmail = settings.email || "hello@aaujarbyajita.com.np"

  return (
    <div className="customer-page-shell">
      <section className="customer-page-hero">
        <p className="section-label">AAUJAR / PRIVACY</p>
        <h1>PRIVACY POLICY.</h1>
        <p>
          How AAUJAR BY AJITA collects, uses, and protects information you share
          with us through this website.
        </p>
      </section>

      <section className="customer-page-content">
        <p className="section-label">LAST UPDATED: DECEMBER 2026</p>
        <div className="legal-document">
          {SECTIONS.map((section, index) => (
            <article key={section.title}>
              <h2>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
          <article>
            <h2>
              <span>07</span>
              Contact
            </h2>
            <p>
              For privacy questions or requests, email{" "}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
          </article>
        </div>
        <div className="legal-doc-links">
          <Link to="/terms">Read terms &amp; conditions →</Link>
          <Link to="/contact">Contact the studio →</Link>
        </div>
      </section>
    </div>
  )
}
