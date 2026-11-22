import { useParams, useNavigate } from "react-router"
import { useSiteData } from "@/shared/context/SiteDataContext"
import SmartImage from "@/shared/components/SmartImage"

export default function ProjectDetail() {
  const { slug } = useParams()
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const { studentWorks: projects } = useSiteData()
  const project = projects.find((p) => p.slug === slug)

  if (!project)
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
          Project not found.
        </p>
        <button
          onClick={() => go("/student-work")}
          className="btn-ghost"
          style={{ marginTop: 24, display: "inline-flex" }}
        >
          BACK TO STUDENT WORK →
        </button>
      </div>
    )

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          position: "relative",
          height: "85vh",
          minHeight: 600,
          background: "var(--charcoal)",
          overflow: "hidden",
        }}
      >
        <SmartImage
          src={project.heroImage}
          alt={project.title}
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
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)",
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
            padding: "0 48px 60px",
            maxWidth: 1440,
            margin: "0 auto",
          }}
        >
          <button
            onClick={() => go("/student-work")}
            className="btn-ghost"
            style={{
              color: "var(--champagne)",
              borderColor: "var(--muted-brown)",
              marginBottom: 28,
              width: "fit-content",
            }}
          >
            ← STUDENT WORK
          </button>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 8 }}
          >
            PROJECT {project.num} · {project.category}
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              fontSize: "clamp(2.5rem,6vw,6rem)",
              lineHeight: 1.0,
              marginBottom: 8,
            }}
          >
            {project.title}
          </h1>
          <p
            style={{
              color: "var(--champagne)",
              fontSize: "0.85rem",
              letterSpacing: "0.15em",
            }}
          >
            BY {project.student.toUpperCase()} · {project.course.toUpperCase()}
          </p>
        </div>
      </section>

      {/* Content */}
      <section
        style={{ background: "var(--warm-white)", padding: "80px 40px" }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 80,
              marginBottom: 60,
            }}
          >
            <div>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 16 }}
              >
                CONCEPT
              </p>
              <p
                style={{
                  color: "var(--charcoal)",
                  fontSize: "1.05rem",
                  lineHeight: 1.75,
                }}
              >
                {project.concept}
              </p>
            </div>
            <div>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 16 }}
              >
                INSPIRATION
              </p>
              <p
                style={{
                  color: "var(--charcoal)",
                  fontSize: "1.05rem",
                  lineHeight: 1.75,
                }}
              >
                {project.inspiration}
              </p>
            </div>
          </div>

          {/* Large image */}
          <div
            className="img-zoom"
            style={{
              overflow: "hidden",
              background: "var(--champagne)",
              marginBottom: 6,
            }}
          >
            <SmartImage
              src={project.images[0]}
              alt="Project"
              style={{ width: "100%", height: "560px", objectFit: "cover" }}
            />
          </div>

          {/* Process images grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
              marginBottom: 6,
            }}
          >
            {project.images.slice(1, 4).map((src, i) => (
              <div
                key={i}
                className="img-zoom"
                style={{
                  overflow: "hidden",
                  background: "var(--champagne)",
                  height: 300,
                }}
              >
                <SmartImage
                  src={src}
                  alt="Process"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ))}
          </div>

          {/* Fabric + Final */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: 6,
              marginBottom: 60,
            }}
          >
            {project.images.slice(4, 6).map((src, i) => (
              <div
                key={i}
                className="img-zoom"
                style={{
                  overflow: "hidden",
                  background: "var(--champagne)",
                  height: 400,
                }}
              >
                <SmartImage
                  src={src}
                  alt="Final garment"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            ))}
          </div>

          {/* Process labels */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 2,
              marginBottom: 60,
            }}
          >
            {["SKETCHES", "FABRIC DEVELOPMENT", "PROCESS", "FINAL GARMENT"].map(
              (label, i) => (
                <div
                  key={label}
                  style={{
                    borderTop: "1px solid rgba(139,107,74,0.15)",
                    padding: "20px 0",
                  }}
                >
                  <p
                    className="section-label"
                    style={{ color: "var(--burgundy)", marginBottom: 6 }}
                  >{`0${i + 1}`}</p>
                  <p
                    className="section-label"
                    style={{ color: "var(--charcoal)" }}
                  >
                    {label}
                  </p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Other projects */}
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
              MORE STUDENT WORK
            </p>
            <button onClick={() => go("/student-work")} className="btn-ghost">
              ALL WORK →
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
            }}
          >
            {projects
              .filter((p) => p.slug !== slug)
              .slice(0, 3)
              .map((p) => (
                <div
                  key={p.slug}
                  className="img-zoom"
                  style={{
                    overflow: "hidden",
                    background: "var(--champagne)",
                    position: "relative",
                    height: 300,
                    cursor: "pointer",
                  }}
                  onClick={() => go(`/student-work/${p.slug}`)}
                >
                  <SmartImage
                    src={p.image}
                    alt={p.title}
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
                        "linear-gradient(to top, rgba(0,0,0,0.65), transparent 55%)",
                    }}
                  />
                  <div style={{ position: "absolute", bottom: 16, left: 16 }}>
                    <p
                      className="section-label"
                      style={{ color: "var(--champagne)", marginBottom: 4 }}
                    >
                      {p.num}
                    </p>
                    <p
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        color: "var(--ivory)",
                        fontSize: "1rem",
                      }}
                    >
                      {p.title}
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
