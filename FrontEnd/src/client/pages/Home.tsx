import { useEffect, useRef } from "react"
import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"
import { useSiteData } from "@/shared/context/SiteDataContext"

function useReveal(cls = "reveal") {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("visible")
          obs.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

export default function Home() {
  const { courses } = useSiteData()
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const r1 = useReveal(),
    r2 = useReveal(),
    r3 = useReveal(),
    r4 = useReveal(),
    r5 = useReveal()
  const philosophyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = philosophyRef.current
    if (!el) return
    const words = el.querySelectorAll(".philosophy-word")
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          words.forEach((w, i) =>
            setTimeout(() => w.classList.add("visible"), i * 120),
          )
          obs.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div>
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "100vh",
          minHeight: 700,
          overflow: "hidden",
          background: "var(--charcoal)",
        }}
      >
        <div
          style={{ position: "absolute", inset: 0 }}
          className="animate-hero-zoom"
        >
          <img
            src={I.hero1}
            alt="Fashion editorial"
            fetchPriority="high"
            decoding="async"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.65,
            }}
          />
        </div>
        {/* second image overlay top-right */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            right: 0,
            width: "28%",
            height: "55%",
            overflow: "hidden",
          }}
          className="hidden lg:block"
        >
          <img
            src={I.modelBeige}
            alt=""
            decoding="async"
            style={{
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
                "linear-gradient(to left, transparent, rgba(17,16,16,0.6))",
              pointerEvents: "none",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to right, rgba(0,0,0,0.65) 40%, rgba(0,0,0,0.1) 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />

        {/* Side text */}
        <div
          style={{
            position: "absolute",
            left: 20,
            bottom: 100,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
          className="hidden md:flex"
        >
          <span
            className="vertical-text section-label"
            style={{ color: "var(--champagne)", opacity: 0.55 }}
          >
            POKHARA · NEPAL
          </span>
          <div
            style={{
              width: 1,
              height: 60,
              background: "var(--champagne)",
              opacity: 0.3,
            }}
          />
        </div>

        {/* Main content */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
          className="px-5 sm:px-10 md:px-14 lg:px-20"
        >
          <p
            className="animate-fade-up delay-200 section-label"
            style={{ color: "var(--champagne)", marginBottom: 20 }}
          >
            FASHION DESIGN ACADEMY
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              lineHeight: 0.92,
              marginBottom: 24,
              color: "var(--ivory)",
            }}
          >
            <span
              className="animate-fade-up delay-400 block"
              style={{
                fontSize: "clamp(3.5rem,13vw,11rem)",
                letterSpacing: "-0.02em",
              }}
            >
              AAUJAR
            </span>
            <span
              className="animate-fade-up delay-600 block"
              style={{
                fontSize: "clamp(1.4rem,5vw,4.5rem)",
                letterSpacing: "0.18em",
                fontStyle: "italic",
                color: "var(--champagne)",
              }}
            >
              BY AJITA
            </span>
          </h1>
          <p
            className="animate-fade-up delay-800 font-serif"
            style={{
              fontSize: "clamp(1.1rem,2.5vw,2rem)",
              color: "var(--ivory)",
              opacity: 0.75,
              marginBottom: 36,
              fontStyle: "italic",
              maxWidth: 520,
            }}
          >
            &ldquo;CREATE YOUR OWN LANGUAGE.&rdquo;
          </p>
          <div
            className="animate-fade-up delay-1000"
            style={{ display: "flex", flexWrap: "wrap", gap: 14 }}
          >
            <button
              onClick={() => go("/courses")}
              className="btn-primary"
              style={{ background: "var(--ivory)", color: "var(--charcoal)" }}
            >
              EXPLORE COURSES ↗
            </button>
            <button
              onClick={() => go("/student-work")}
              className="btn-outline"
              style={{ borderColor: "var(--ivory)", color: "var(--ivory)" }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  "var(--ivory)"
                ;(e.currentTarget as HTMLButtonElement).style.color =
                  "var(--charcoal)"
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  "transparent"
                ;(e.currentTarget as HTMLButtonElement).style.color =
                  "var(--ivory)"
              }}
            >
              DISCOVER OUR WORK ↗
            </button>
          </div>
        </div>

        {/* Scroll */}
        <div
          style={{
            position: "absolute",
            bottom: 32,
            right: 48,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
          className="animate-fade-up delay-1400"
        >
          <span
            className="section-label"
            style={{ color: "var(--ivory)", opacity: 0.4 }}
          >
            SCROLL
          </span>
          <span
            className="animate-scroll-bob"
            style={{ color: "var(--champagne)", opacity: 0.5 }}
          >
            ↓
          </span>
        </div>
      </section>

      {/* ── IMAGE COLLAGE ── */}
      <section
        style={{
          background: "var(--ivory)",
          padding: "80px 0",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Giant background text */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            overflow: "hidden",
          }}
        >
          <span
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(4rem,12vw,14rem)",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "rgba(139,107,74,0.06)",
              whiteSpace: "nowrap",
              userSelect: "none",
            }}
          >
            CRAFT / CULTURE / CREATION
          </span>
        </div>
        <div
          ref={r1}
          className="reveal"
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            padding: "0 clamp(16px,4vw,40px)",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            className="home-collage-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 0.8fr 1fr",
              gridTemplateRows: "280px 280px",
              gap: 8,
            }}
          >
            <div
              className="img-zoom"
              style={{
                gridRow: "1/3",
                overflow: "hidden",
                background: "var(--champagne)",
              }}
            >
              <img
                src={I.runway3}
                alt="Fashion runway"
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.sketch}
                alt="Fashion sketches"
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.fabric1}
                alt="Fabric texture"
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.sewing}
                alt="Sewing studio"
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.lace}
                alt="Embroidery"
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── STATEMENT ── */}
      <section
        style={{
          background: "var(--charcoal)",
          padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)",
          overflow: "hidden",
        }}
      >
        <div
          ref={r2}
          className="reveal"
          style={{ maxWidth: 1440, margin: "0 auto" }}
        >
          <div ref={philosophyRef} style={{ marginBottom: 60 }}>
            {["WE DON'T", "FOLLOW FASHION.", "WE CREATE IT."].map((line, i) => (
              <div
                key={i}
                className="philosophy-word"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "clamp(2.5rem,8vw,8rem)",
                  color: i === 1 ? "var(--champagne)" : "var(--ivory)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                  transitionDelay: `${i * 0.12}s`,
                }}
              >
                {line}
              </div>
            ))}
          </div>
          {/* Moving image strip */}
          <div
            style={{ overflow: "hidden", height: 180, position: "relative" }}
          >
            <div
              style={{
                display: "flex",
                gap: 8,
                animation: "slideLeft 20s linear infinite",
                width: "max-content",
              }}
            >
              {[
                I.modelBlack,
                I.runway4,
                I.couturMaroon,
                I.modelGreen,
                I.modelRed,
                I.modelWD,
                I.couturBeige,
                I.modelBlack,
                I.runway4,
                I.couturMaroon,
                I.modelGreen,
                I.modelRed,
                I.modelWD,
                I.couturBeige,
              ].map((src, i) => (
                <div
                  key={i}
                  style={{
                    width: 120,
                    height: 180,
                    flexShrink: 0,
                    overflow: "hidden",
                    background: "var(--deep-brown)",
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.7,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED COURSES ── */}
      <section
        style={{
          background: "var(--warm-white)",
          padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)",
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 48,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 12 }}
              >
                FEATURED COURSES
              </p>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "clamp(2rem,5vw,4rem)",
                  color: "var(--charcoal)",
                  lineHeight: 1.05,
                }}
              >
                LEARN THE
                <br />
                LANGUAGE OF FASHION.
              </h2>
            </div>
            <button onClick={() => go("/courses")} className="btn-ghost">
              ALL COURSES →
            </button>
          </div>
          <div
            ref={r3}
            className="reveal grid-courses"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 2,
            }}
          >
            {courses.slice(0, 3).map((c) => (
              <div
                key={c.slug}
                className="group"
                style={{
                  position: "relative",
                  overflow: "hidden",
                  cursor: "pointer",
                  background: "var(--champagne)",
                  aspectRatio: "3/4",
                }}
                onClick={() => go(`/courses/${c.slug}`)}
              >
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transition: "transform 0.8s cubic-bezier(0.22,1,0.36,1)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.07)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "28px 24px",
                  }}
                >
                  <p
                    className="section-label"
                    style={{ color: "var(--champagne)", marginBottom: 6 }}
                  >
                    {c.duration}
                  </p>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--ivory)",
                      fontSize: "1.3rem",
                      marginBottom: 8,
                    }}
                  >
                    {c.title}
                  </h3>
                  <span
                    className="btn-ghost"
                    style={{
                      color: "var(--champagne)",
                      borderColor: "var(--champagne)",
                      fontSize: "0.65rem",
                    }}
                  >
                    EXPLORE COURSE →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STUDENT WORK collage ── */}
      <section
        style={{
          background: "var(--ivory)",
          padding: "clamp(60px,8vw,100px) clamp(20px,4vw,40px)",
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 48,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(2.5rem,7vw,7rem)",
                color: "var(--charcoal)",
                lineHeight: 0.9,
                letterSpacing: "-0.02em",
              }}
            >
              MADE AT
              <br />
              AAUJAR.
            </h2>
            <button onClick={() => go("/student-work")} className="btn-ghost">
              VIEW ALL STUDENT WORK →
            </button>
          </div>
          <div
            ref={r4}
            className="reveal student-work-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gridTemplateRows: "260px 320px",
              gap: 6,
            }}
          >
            {[
              {
                src: I.modelGreen,
                span: "1/3",
                row: "1/2",
                project: "Contemporary Silhouettes",
                student: "Anisha Gurung",
              },
              {
                src: I.sketchFull,
                span: "3/4",
                row: "1/2",
                project: "Fashion Illustration",
                student: "Priya S.",
              },
              {
                src: I.lace,
                span: "4/5",
                row: "1/2",
                project: "Thread & Identity",
                student: "Maya Thapa",
              },
              {
                src: I.fabric1,
                span: "1/2",
                row: "2/3",
                project: "Textile Study",
                student: "Sabina P.",
              },
              {
                src: I.sewing,
                span: "2/4",
                row: "2/3",
                project: "The Drape Study",
                student: "Kavita Rai",
              },
              {
                src: I.modelRed,
                span: "4/5",
                row: "2/3",
                project: "Nepali Silhouette",
                student: "Ritu K.",
              },
            ].map(({ src, span, row, project, student }) => (
              <div
                key={src + span}
                className="img-zoom group"
                style={{
                  gridColumn: span,
                  gridRow: row,
                  overflow: "hidden",
                  background: "var(--champagne)",
                  cursor: "pointer",
                  position: "relative",
                }}
              >
                <img
                  src={src}
                  alt={project}
                  loading="lazy"
                  decoding="async"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(17,16,16,0)",
                    transition: "background 0.4s ease",
                  }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLElement).style.background =
                      "rgba(17,16,16,0.6)"
                    const info = (e.currentTarget as HTMLElement)
                      .nextElementSibling as HTMLElement
                    if (info) info.style.opacity = "1"
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLElement).style.background =
                      "rgba(17,16,16,0)"
                    const info = (e.currentTarget as HTMLElement)
                      .nextElementSibling as HTMLElement
                    if (info) info.style.opacity = "0"
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    left: 16,
                    opacity: 0,
                    transition: "opacity 0.4s ease",
                    pointerEvents: "none",
                  }}
                >
                  <p
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--ivory)",
                      fontSize: "1rem",
                    }}
                  >
                    {project}
                  </p>
                  <p
                    className="section-label"
                    style={{ color: "var(--champagne)", marginTop: 4 }}
                  >
                    {student}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          background: "var(--charcoal)",
          minHeight: 600,
        }}
      >
        <div
          style={{ position: "absolute", inset: 0 }}
          className="img-zoom overflow-hidden"
        >
          <img
            src={I.cta}
            alt="Fashion model"
            loading="lazy"
            decoding="async"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.45,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to right, rgba(0,0,0,0.8) 50%, rgba(0,0,0,0.2))",
              pointerEvents: "none",
            }}
          />
        </div>
        <div
          ref={r5}
          className="reveal"
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1440,
            margin: "0 auto",
            padding: "clamp(60px,10vw,120px) clamp(20px,4vw,40px)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                color: "var(--ivory)",
                fontSize: "clamp(2.5rem,8vw,8rem)",
                lineHeight: 0.9,
                letterSpacing: "-0.01em",
                marginBottom: 32,
              }}
            >
              YOUR IDEA.
              <br />
              <span style={{ color: "var(--champagne)" }}>YOUR CRAFT.</span>
              <br />
              YOUR AAUJAR.
            </h2>
            <button
              onClick={() => go("/admission")}
              className="btn-primary"
              style={{ background: "var(--ivory)", color: "var(--charcoal)" }}
            >
              START YOUR JOURNEY ↗
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
