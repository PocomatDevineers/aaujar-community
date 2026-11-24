import { useParams, useNavigate } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"

export default function CourseDetail() {
  const { courses } = useSiteData()
  const { slug } = useParams()
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const course = courses.find((c) => c.slug === slug)

  if (!course)
    return (
      <div
        style={{
          padding: "200px 40px",
          textAlign: "center",
          background: "var(--ivory)",
        }}
      >
        <p
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "2rem",
            color: "var(--charcoal)",
          }}
        >
          Course not found.
        </p>
        <button
          onClick={() => go("/courses")}
          className="btn-ghost"
          style={{ marginTop: 24, display: "inline-flex" }}
        >
          BACK TO COURSES →
        </button>
      </div>
    )

  return (
    <div>
      {/* ── Hero ── */}
      <section
        style={{
          position: "relative",
          height: "80vh",
          minHeight: 560,
          background: "var(--charcoal)",
          overflow: "hidden",
        }}
      >
        <img
          src={course.heroImage}
          alt={course.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.55,
          }}
          className="animate-hero-zoom"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%)",
          }}
        />
        <div
          className="animate-fade-up delay-400"
          style={{
            position: "relative",
            zIndex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "0 48px 64px",
            maxWidth: 1440,
            margin: "0 auto",
          }}
        >
          <button
            onClick={() => go("/courses")}
            className="btn-ghost"
            style={{
              color: "var(--champagne)",
              borderColor: "var(--muted-brown)",
              marginBottom: 32,
              width: "fit-content",
            }}
          >
            ← BACK TO COURSES
          </button>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 8 }}
          >
            {course.num} — {course.duration}
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              fontSize: "clamp(2.5rem,6vw,6rem)",
              lineHeight: 1,
              marginBottom: 12,
            }}
          >
            {course.title}
          </h1>
          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--champagne)",
              fontStyle: "italic",
              fontSize: "1.1rem",
            }}
          >
            {course.tagline}
          </p>
        </div>
      </section>

      {/* ── Content ── */}
      <section
        style={{ background: "var(--warm-white)", padding: "80px 40px" }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 340px",
              gap: 60,
              alignItems: "start",
            }}
          >
            {/* Main */}
            <div>
              <div style={{ marginBottom: 56 }}>
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", marginBottom: 16 }}
                >
                  OVERVIEW
                </p>
                <p
                  style={{
                    color: "var(--charcoal)",
                    fontSize: "1.05rem",
                    lineHeight: 1.75,
                  }}
                >
                  {course.overview}
                </p>
              </div>
              {/* Image strip */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.5fr 1fr 1fr",
                  gap: 6,
                  marginBottom: 56,
                }}
              >
                {course.images.slice(0, 3).map((src, i) => (
                  <div
                    key={i}
                    className="img-zoom"
                    style={{
                      overflow: "hidden",
                      background: "var(--champagne)",
                      height: i === 0 ? 320 : 220,
                    }}
                  >
                    <img
                      src={src}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 48 }}>
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", marginBottom: 16 }}
                >
                  WHAT YOU WILL LEARN
                </p>
                <ul
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {course.learn.map((l) => (
                    <li
                      key={l}
                      style={{
                        display: "flex",
                        gap: 14,
                        color: "var(--charcoal)",
                        fontSize: "1rem",
                        lineHeight: 1.5,
                        borderBottom: "1px solid rgba(139,107,74,0.1)",
                        paddingBottom: 10,
                      }}
                    >
                      <span style={{ color: "var(--burgundy)", flexShrink: 0 }}>
                        —
                      </span>
                      {l}
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ marginBottom: 48 }}>
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", marginBottom: 16 }}
                >
                  CURRICULUM
                </p>
                <ul
                  style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                  {course.curriculum.map((c) => (
                    <li
                      key={c}
                      style={{
                        display: "flex",
                        gap: 14,
                        color: "var(--charcoal)",
                        fontSize: "1rem",
                        lineHeight: 1.5,
                        borderBottom: "1px solid rgba(139,107,74,0.1)",
                        paddingBottom: 10,
                      }}
                    >
                      <span style={{ color: "var(--burgundy)", flexShrink: 0 }}>
                        —
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Second image row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 6,
                  marginBottom: 56,
                }}
              >
                {course.images.slice(3, 5).map((src, i) => (
                  <div
                    key={i}
                    className="img-zoom"
                    style={{
                      overflow: "hidden",
                      background: "var(--champagne)",
                      height: 280,
                    }}
                  >
                    <img
                      src={src}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 40,
                  marginBottom: 48,
                }}
              >
                <div>
                  <p
                    className="section-label"
                    style={{ color: "var(--muted-brown)", marginBottom: 12 }}
                  >
                    PRACTICAL PROJECTS
                  </p>
                  {course.projects.map((p) => (
                    <p
                      key={p}
                      style={{
                        color: "var(--charcoal)",
                        fontSize: "0.875rem",
                        lineHeight: 1.6,
                        borderBottom: "1px solid rgba(139,107,74,0.1)",
                        paddingBottom: 8,
                        marginBottom: 8,
                      }}
                    >
                      — {p}
                    </p>
                  ))}
                </div>
                <div>
                  <p
                    className="section-label"
                    style={{ color: "var(--muted-brown)", marginBottom: 12 }}
                  >
                    SKILLS DEVELOPED
                  </p>
                  {course.skills.map((s) => (
                    <p
                      key={s}
                      style={{
                        color: "var(--charcoal)",
                        fontSize: "0.875rem",
                        lineHeight: 1.6,
                        borderBottom: "1px solid rgba(139,107,74,0.1)",
                        paddingBottom: 8,
                        marginBottom: 8,
                      }}
                    >
                      — {s}
                    </p>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: 48 }}>
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", marginBottom: 12 }}
                >
                  CAREER OPPORTUNITIES
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {course.careers.map((c) => (
                    <span
                      key={c}
                      style={{
                        border: "1px solid rgba(139,107,74,0.25)",
                        color: "var(--muted-brown)",
                        fontSize: "0.82rem",
                        letterSpacing: "0.1em",
                        padding: "6px 14px",
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div
              style={{
                position: "sticky",
                top: 90,
                background: "var(--charcoal)",
                padding: 32,
              }}
            >
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 24 }}
              >
                COURSE INFO
              </p>
              {[
                ["Duration", course.duration],
                ["Requirements", course.requirements],
                ["Outcomes", course.outcomes],
                ["Admission", course.admission],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    borderTop: "1px solid rgba(139,107,74,0.15)",
                    padding: "16px 0",
                  }}
                >
                  <p
                    className="section-label"
                    style={{ color: "var(--muted-brown)", marginBottom: 6 }}
                  >
                    {k.toUpperCase()}
                  </p>
                  <p
                    style={{
                      color: "var(--champagne)",
                      fontSize: "0.93rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {v}
                  </p>
                </div>
              ))}
              <button
                onClick={() => go("/admission")}
                className="btn-primary"
                style={{
                  background: "var(--ivory)",
                  color: "var(--charcoal)",
                  width: "100%",
                  textAlign: "center",
                  marginTop: 32,
                  display: "block",
                }}
              >
                ENROLL NOW ↗
              </button>
              <button
                onClick={() => go("/contact")}
                style={{
                  width: "100%",
                  textAlign: "center",
                  marginTop: 12,
                  color: "var(--muted-brown)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "0.82rem",
                  letterSpacing: "0.12em",
                }}
              >
                ASK A QUESTION
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── More courses ── */}
      <section
        style={{
          background: "var(--ivory)",
          padding: "60px 40px",
          borderTop: "1px solid rgba(139,107,74,0.1)",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 32,
            }}
          >
            <p
              className="section-label"
              style={{ color: "var(--muted-brown)" }}
            >
              MORE COURSES
            </p>
            <button onClick={() => go("/courses")} className="btn-ghost">
              ALL COURSES →
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
            }}
          >
            {courses.filter((c) => c.slug !== slug)
              .slice(0, 3)
              .map((c) => (
                <div
                  key={c.slug}
                  className="img-zoom group"
                  style={{
                    overflow: "hidden",
                    cursor: "pointer",
                    background: "var(--champagne)",
                    position: "relative",
                    height: 260,
                  }}
                  onClick={() => go(`/courses/${c.slug}`)}
                >
                  <img
                    src={c.image}
                    alt={c.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(0,0,0,0.7), transparent 50%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 20,
                      left: 20,
                      right: 20,
                    }}
                  >
                    <p
                      className="section-label"
                      style={{ color: "var(--champagne)", marginBottom: 4 }}
                    >
                      {c.num}
                    </p>
                    <p
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        color: "var(--ivory)",
                        fontSize: "1rem",
                      }}
                    >
                      {c.title}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}
