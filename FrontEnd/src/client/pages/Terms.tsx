import { Link } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"

const SECTIONS = [
  {
    title: "Website use",
    body: [
      "This website is operated by AAUJAR BY AJITA in Pokhara, Nepal. By browsing or submitting a form, you agree to use the site only for lawful purposes and not attempt to interfere with its operation or security.",
    ],
  },
  {
    title: "Course and admission information",
    body: [
      "Course descriptions, schedules, fees, and intake details are provided for general information and may change. An application or inquiry does not guarantee admission; final confirmation is communicated directly by the studio.",
    ],
  },
  {
    title: "Product inquiries and orders",
    body: [
      "Shop listings and quote requests are not a completed purchase. Availability, measurements, pricing, and delivery timelines are confirmed by our team after an inquiry is reviewed.",
    ],
  },
  {
    title: "Content ownership",
    body: [
      "Text, images, designs, student work, and brand materials on this website belong to AAUJAR BY AJITA or their respective owners. You may view and share links for personal, non-commercial reference, but may not reproduce or reuse the material without permission.",
    ],
  },
  {
    title: "External links",
    body: [
      "Links to social platforms or other websites are provided for convenience. We do not control the content, privacy practices, or availability of those third-party sites.",
    ],
  },
  {
    title: "No warranties",
    body: [
      "We work to keep information accurate and the website available, but provide it on an as-is basis. We are not liable for losses caused by interrupted access, reliance on informational content, or third-party services.",
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "We may update these terms as the website or studio practices change. The current version is always available on this page.",
    ],
  },
]

export default function Terms() {
  const { settings } = useSiteData()
  const contactEmail = settings.email || "hello@aaujarbyajita.com.np"

  return (
    <div className="customer-page-shell">
      <section className="customer-page-hero">
        <p className="section-label">AAUJAR / TERMS</p>
        <h1>TERMS &amp; CONDITIONS.</h1>
        <p>
          The rules for using this website and the information shared through
          AAUJAR BY AJITA.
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
              <span>08</span>
              Contact
            </h2>
            <p>
              Questions about these terms can be sent to{" "}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
          </article>
        </div>
        <div className="legal-doc-links">
          <Link to="/privacy">Read privacy policy →</Link>
          <Link to="/contact">Contact the studio →</Link>
        </div>
      </section>
    </div>
  )
}
