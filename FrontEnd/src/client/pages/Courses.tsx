import { useState } from "react"
import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"
import { useSiteData } from "@/shared/context/SiteDataContext"

export default function Courses() {
  const { courses } = useSiteData()
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null)

  return (
    <div>
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          height: "100vh",
          minHeight: 700,
          background: "var(--charcoal)",
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        <div
          className="img-zoom"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            background: "var(--deep-brown)",
          }}
        >
          <img
            src={I.runway2}
            alt="Fashion runway"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.5,
            }}
            className="animate-hero-zoom"
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%)",
          }}
        />
        <div
          className="animate-fade-up delay-200"
          style={{
            position: "relative",
            zIndex: 1,
            padding: "0 48px 80px",
            maxWidth: 1440,
            width: "100%",
          }}
        >
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 16 }}
          >
            OUR COURSES / 02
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
              style={{ display: "block", fontSize: "clamp(4rem,12vw,11rem)" }}
            >
              LEARN.
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(4rem,12vw,11rem)",
                color: "var(--champagne)",
              }}
            >
              DESIGN.
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,12vw,11rem)" }}
            >
              CREATE.
            </span>
          </h1>
        </div>
      </section>

      {/* ── COURSE LIST ── */}
      <section style={{ background: "var(--ivory)", padding: "80px 0" }}>
        <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 60,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 12 }}
              >
                COURSE CATALOGUE
              </p>
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "clamp(1rem,1.8vw,1.4rem)",
                  color: "var(--muted-brown)",
                  fontStyle: "italic",
                }}
              >
                From first sketch to finished garment.
              </p>
            </div>
          </div>
          {/* Course list */}
          <div style={{ position: "relative" }}>
            {courses.map((c) => (
              <div
                key={c.slug}
                onMouseEnter={() => setHoveredCourse(c.slug)}
                onMouseLeave={() => setHoveredCourse(null)}
                onClick={() => go(`/courses/${c.slug}`)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "80px 1fr auto 60px",
                  alignItems: "center",
                  gap: 40,
                  borderTop: "1px solid rgba(139,107,74,0.15)",
                  padding: "36px 0",
                  cursor: "pointer",
                  transition: "padding 0.3s ease",
                }}
                onMouseOver={(e) => {
                  ;(e.currentTarget as HTMLElement).style.paddingLeft = "16px"
                }}
                onMouseOut={(e) => {
                  ;(e.currentTarget as HTMLElement).style.paddingLeft = "0"
                }}
              >
                <span
                  className="section-label"
                  style={{
                    color:
                      hoveredCourse === c.slug
                        ? "var(--burgundy)"
                        : "var(--muted-brown)",
                    transition: "color 0.2s",
                  }}
                >
                  {c.num}
                </span>
                <h3
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    color: "var(--charcoal)",
                    fontSize: "clamp(1.5rem,3.5vw,3rem)",
                    lineHeight: 1,
                    transition: "font-size 0.3s ease",
                  }}
                >
                  {hoveredCourse === c.slug ? (
                    <span style={{ fontSize: "clamp(2rem,4vw,3.8rem)" }}>
                      {c.title}
                    </span>
                  ) : (
                    c.title
                  )}
                </h3>
                <span
                  className="section-label"
                  style={{ color: "var(--muted-brown)" }}
                >
                  {c.duration}
                </span>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1.5rem",
                    color:
                      hoveredCourse === c.slug
                        ? "var(--burgundy)"
                        : "var(--muted-brown)",
                    transition: "all 0.3s ease",
                    transform:
                      hoveredCourse === c.slug
                        ? "translate(4px,-4px)"
                        : "translate(0,0)",
                    display: "inline-block",
                  }}
                >
                  ↗
                </span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid rgba(139,107,74,0.15)" }} />
          </div>
        </div>
      </section>

      {/* ── WHY AAUJAR ── */}
      <section style={{ background: "var(--charcoal)", padding: "100px 40px" }}>
        <div
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 80,
            alignItems: "center",
          }}
        >
          <div>
            <p
              className="section-label"
              style={{ color: "var(--muted-brown)", marginBottom: 16 }}
            >
              WHY AAUJAR
            </p>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                color: "var(--ivory)",
                fontSize: "clamp(2rem,4vw,3.5rem)",
                lineHeight: 1.1,
                marginBottom: 32,
              }}
            >
              A DIFFERENT KIND OF FASHION EDUCATION.
            </h2>
            {[
              [
                "Small class sizes",
                "Intimate studio learning with personal attention from Ajita.",
              ],
              [
                "Cultural grounding",
                "Every course is informed by Nepal's rich textile and craft heritage.",
              ],
              [
                "Industry connections",
                "Guidance toward real career paths in fashion, design and crafts.",
              ],
              [
                "Studio access",
                "Work in a real atelier environment with professional tools and materials.",
              ],
            ].map(([title, desc]) => (
              <div
                key={title}
                style={{
                  borderTop: "1px solid rgba(139,107,74,0.15)",
                  padding: "20px 0",
                }}
              >
                <p
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    color: "var(--ivory)",
                    fontSize: "1rem",
                    marginBottom: 6,
                  }}
                >
                  {title}
                </p>
                <p
                  style={{
                    color: "var(--champagne)",
                    fontSize: "0.8rem",
                    opacity: 0.6,
                  }}
                >
                  {desc}
                </p>
              </div>
            ))}
          </div>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
          >
            {[I.designers2, I.sewingAtlr, I.sewing2, I.studio].map((src, i) => (
              <div
                key={i}
                className="img-zoom"
                style={{
                  overflow: "hidden",
                  background: "var(--deep-brown)",
                  height: 260,
                }}
              >
                <img
                  src={src}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.8,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
