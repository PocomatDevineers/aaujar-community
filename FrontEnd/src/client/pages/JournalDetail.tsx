import { useNavigate, useParams } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"

export default function JournalDetail() {
  const { articles } = useSiteData()
  const { slug } = useParams()
  const navigate = useNavigate()
  const article = articles.find((item) => item.slug === slug)

  const go = (path: string) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }

  if (!article) {
    return (
      <div
        style={{
          minHeight: "70vh",
          padding: "180px 40px 100px",
          textAlign: "center",
          background: "var(--ivory)",
        }}
      >
        <p
          className="section-label"
          style={{ color: "var(--muted-brown)", marginBottom: 16 }}
        >
          THE AAUJAR JOURNAL
        </p>
        <p
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "2rem",
            color: "var(--charcoal)",
            marginBottom: 28,
          }}
        >
          Story not found.
        </p>
        <button
          onClick={() => go("/journal")}
          className="btn-ghost"
          style={{ background: "none", cursor: "pointer" }}
        >
          BACK TO JOURNAL →
        </button>
      </div>
    )
  }

  const related = articles.filter((item) => item.slug !== article.slug).slice(
    0,
    3,
  )

  return (
    <div>
      <section
        style={{
          position: "relative",
          height: "82vh",
          minHeight: 620,
          background: "var(--charcoal)",
          overflow: "hidden",
        }}
      >
        <img
          src={article.image}
          alt={article.title}
          fetchPriority="high"
          decoding="async"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.48,
          }}
          className="animate-hero-zoom"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(17,16,16,0.92) 0%, rgba(17,16,16,0.16) 72%)",
            pointerEvents: "none",
          }}
        />
        <div
          className="animate-fade-up delay-200"
          style={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 40px 64px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={() => go("/journal")}
            className="btn-ghost"
            style={{
              color: "var(--champagne)",
              borderColor: "var(--muted-brown)",
              background: "none",
              cursor: "pointer",
              width: "fit-content",
              marginBottom: 28,
            }}
          >
            ← JOURNAL
          </button>
          <p
            className="section-label"
            style={{ color: "var(--champagne)", marginBottom: 12 }}
          >
            {article.category} · {article.date} · {article.readTime}
          </p>
          <h1
            style={{
              maxWidth: 980,
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              fontSize: "clamp(2.8rem,7vw,7rem)",
              lineHeight: 0.96,
              letterSpacing: "-0.02em",
            }}
          >
            {article.title}
          </h1>
        </div>
      </section>

      <section
        style={{ background: "var(--warm-white)", padding: "88px 40px" }}
      >
        <article style={{ maxWidth: 860, margin: "0 auto" }}>
          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--charcoal)",
              fontSize: "clamp(1.35rem,2.5vw,2rem)",
              lineHeight: 1.5,
              marginBottom: 48,
            }}
          >
            {article.excerpt}
          </p>
          <div
            style={{
              width: 40,
              height: 1,
              background: "var(--muted-brown)",
              marginBottom: 48,
            }}
          />
          {article.sections.map((section, index) => (
            <div
              key={section.heading}
              style={{
                display: "grid",
                gridTemplateColumns: "52px 1fr",
                gap: 24,
                marginBottom: index === article.sections.length - 1 ? 0 : 48,
              }}
            >
              <p
                className="section-label"
                style={{ color: "var(--burgundy)", paddingTop: 5 }}
              >
                0{index + 1}
              </p>
              <div>
                <h2
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    color: "var(--charcoal)",
                    fontSize: "clamp(1.7rem,3vw,2.6rem)",
                    lineHeight: 1.1,
                    marginBottom: 18,
                  }}
                >
                  {section.heading}
                </h2>
                <p
                  style={{
                    color: "var(--muted-brown)",
                    fontSize: "1rem",
                    lineHeight: 1.85,
                  }}
                >
                  {section.body}
                </p>
              </div>
            </div>
          ))}
        </article>
      </section>

      <section
        style={{ background: "var(--charcoal)", padding: "72px 40px 80px" }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
              marginBottom: 32,
            }}
          >
            <p className="section-label" style={{ color: "var(--champagne)" }}>
              CONTINUE READING
            </p>
            <button
              onClick={() => go("/journal")}
              className="btn-ghost"
              style={{
                color: "var(--champagne)",
                borderColor: "var(--muted-brown)",
                background: "none",
                cursor: "pointer",
              }}
            >
              ALL STORIES →
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 8,
            }}
          >
            {related.map((item) => (
              <button
                key={item.slug}
                onClick={() => go(`/journal/${item.slug}`)}
                style={{
                  position: "relative",
                  height: 320,
                  padding: 0,
                  overflow: "hidden",
                  border: "none",
                  background: "var(--deep-brown)",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.58,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(17,16,16,0.9), transparent 68%)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 22,
                    right: 22,
                    bottom: 22,
                  }}
                >
                  <p
                    className="section-label"
                    style={{ color: "var(--champagne)", marginBottom: 8 }}
                  >
                    {item.category}
                  </p>
                  <p
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--ivory)",
                      fontSize: "1.35rem",
                      lineHeight: 1.15,
                    }}
                  >
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
