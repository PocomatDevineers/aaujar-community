import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"
import { useSiteData } from "@/shared/context/SiteDataContext"
import type { Article } from "@/shared/data/articles"

export default function Journal() {
  const navigate = useNavigate()
  const { articles } = useSiteData()
  const go = (slug: string) => {
    if (!slug) return
    navigate(`/journal/${slug}`)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const featured: Article =
    articles.find((item) => item.featured) ??
    articles[0] ?? {
      slug: "",
      title: "Journal",
      category: "JOURNAL",
      date: "",
      image: I.sketch,
      featured: true,
      excerpt: "Stories on craft, process and Nepali fashion from the Aaujar studio.",
      readTime: "",
      sections: [],
      order: 0,
    }
  const OTHER = articles.filter((item) => item.slug !== featured.slug)
  const lead = OTHER[0] ?? featured
  return (
    <div>
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          height: "90vh",
          minHeight: 640,
          background: "var(--charcoal)",
          overflow: "hidden",
        }}
      >
        <img
          src={I.sketch}
          alt="Journal"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.45,
          }}
          className="animate-hero-zoom"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to right, rgba(0,0,0,0.75) 50%, rgba(0,0,0,0.2))",
          }}
        />
        <div
          className="animate-fade-up delay-200"
          style={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 48px",
          }}
        >
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 16 }}
          >
            THE AAUJAR JOURNAL / 05
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
            }}
          >
            <span
              style={{ display: "block", fontSize: "clamp(4rem,11vw,10rem)" }}
            >
              THE
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(4rem,11vw,10rem)",
                color: "var(--champagne)",
              }}
            >
              AAUJAR
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,11vw,10rem)" }}
            >
              JOURNAL.
            </span>
          </h1>
        </div>
      </section>

      {/* ── FEATURED STORY ── */}
      <section
        style={{ background: "var(--warm-white)", padding: "80px 40px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 32 }}
          >
            FEATURED STORY
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.3fr 1fr",
              gap: 60,
              alignItems: "center",
            }}
          >
            <div
              className="img-zoom"
              style={{
                overflow: "hidden",
                background: "var(--champagne)",
                height: 600,
              }}
            >
              <img
                src={featured.image}
                alt={featured.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div>
              <p
                className="section-label"
                style={{ color: "var(--burgundy)", marginBottom: 12 }}
              >
                {featured.category}
              </p>
              <p
                className="section-label"
                style={{
                  color: "var(--muted-brown)",
                  marginBottom: 20,
                  opacity: 0.6,
                }}
              >
                {featured.date} · {featured.readTime}
              </p>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--charcoal)",
                  fontSize: "clamp(2rem,4vw,3.5rem)",
                  lineHeight: 1.1,
                  marginBottom: 24,
                }}
              >
                {featured.title}
              </h2>
              <div
                style={{
                  width: 32,
                  height: 1,
                  background: "var(--muted-brown)",
                  marginBottom: 24,
                }}
              />
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: "0.9rem",
                  lineHeight: 1.8,
                  marginBottom: 32,
                }}
              >
                {featured.excerpt}
              </p>
              <button
                onClick={() => go(featured.slug)}
                className="btn-ghost"
                style={{ background: "none", cursor: "pointer" }}
              >
                READ STORY →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARTICLES — different layouts ── */}
      <section style={{ background: "var(--ivory)", padding: "80px 40px" }}>
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 40 }}
          >
            LATEST ARTICLES
          </p>

          {/* Article 1 — full width image left */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              marginBottom: 6,
            }}
          >
            <div
              className="img-zoom"
              style={{
                overflow: "hidden",
                background: "var(--champagne)",
                height: 480,
              }}
            >
              <img
                src={lead.image}
                alt={lead.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                background: "var(--charcoal)",
                padding: "48px 56px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
              }}
            >
              <p
                className="section-label"
                style={{ color: "var(--burgundy)", marginBottom: 8 }}
              >
                {lead.category}
              </p>
              <p
                className="section-label"
                style={{
                  color: "var(--muted-brown)",
                  marginBottom: 20,
                  opacity: 0.5,
                }}
              >
                {lead.date}
              </p>
              <h3
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--ivory)",
                  fontSize: "clamp(1.5rem,3vw,2.5rem)",
                  lineHeight: 1.1,
                  marginBottom: 16,
                }}
              >
                {lead.title}
              </h3>
              <p
                style={{
                  color: "var(--champagne)",
                  fontSize: "0.97rem",
                  lineHeight: 1.7,
                  marginBottom: 24,
                  opacity: 0.7,
                }}
              >
                {lead.excerpt}
              </p>
              <button
                onClick={() => go(lead.slug)}
                className="btn-ghost"
                style={{
                  color: "var(--champagne)",
                  borderColor: "var(--muted-brown)",
                  background: "none",
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                READ →
              </button>
            </div>
          </div>

          {/* Articles 2–4 — row of 3 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
            }}
          >
            {OTHER.slice(1).map((a) => (
              <div key={a.slug} className="group" style={{ cursor: "pointer" }}>
                <div
                  className="img-zoom"
                  style={{
                    overflow: "hidden",
                    background: "var(--champagne)",
                    marginBottom: 0,
                  }}
                >
                  <img
                    src={a.image}
                    alt={a.title}
                    style={{
                      width: "100%",
                      height: "320px",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "24px 0",
                    borderBottom: "1px solid rgba(139,107,74,0.15)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    }}
                  >
                    <p
                      className="section-label"
                      style={{ color: "var(--burgundy)" }}
                    >
                      {a.category}
                    </p>
                    <p
                      className="section-label"
                      style={{ color: "var(--muted-brown)", opacity: 0.5 }}
                    >
                      {a.readTime}
                    </p>
                  </div>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--charcoal)",
                      fontSize: "1.3rem",
                      lineHeight: 1.2,
                      marginBottom: 12,
                    }}
                  >
                    {a.title}
                  </h3>
                  <p
                    style={{
                      color: "var(--muted-brown)",
                      fontSize: "0.93rem",
                      lineHeight: 1.6,
                      marginBottom: 16,
                    }}
                  >
                    {a.excerpt}
                  </p>
                  <button
                    onClick={() => go(a.slug)}
                    className="btn-ghost"
                    style={{ background: "none", cursor: "pointer" }}
                  >
                    READ →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
