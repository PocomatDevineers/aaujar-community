import { useEffect, useRef } from "react"
import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"

function useReveal() {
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
      { threshold: 0.1 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

const VALUES = [
  {
    num: "01",
    title: "CREATIVITY",
    desc: "We believe every person has a distinct creative voice. Our role is to help you find, trust and develop it — not to teach you to copy trends.",
    img: I.sketch,
  },
  {
    num: "02",
    title: "CRAFT",
    desc: "Good design is inseparable from good making. We teach the discipline of craft so your ideas can exist in physical, wearable form.",
    img: I.sewing,
  },
  {
    num: "03",
    title: "CULTURE",
    desc: "Nepal's cultural heritage is an extraordinary design resource. We help students draw from it honestly and with contemporary relevance.",
    img: I.fabric1,
  },
  {
    num: "04",
    title: "INDIVIDUALITY",
    desc: "There is no single right way to design. We create space for each student's individual path, personality and perspective.",
    img: I.modelGreen,
  },
]

const HERITAGE_IMGS = [
  I.fabric1,
  I.fabric2,
  I.lace,
  I.traditional,
  I.heritage,
  I.pinning,
]

function ValuesRows() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const rows = container.querySelectorAll<HTMLElement>(".value-row")
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          rows.forEach((row, i) => {
            setTimeout(() => {
              row.style.opacity = "1"
              row.style.transform = "translateX(0)"
            }, i * 140)
          })
          obs.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    obs.observe(container)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      style={{ display: "flex", flexDirection: "column", gap: 0 }}
    >
      {VALUES.map((v) => (
        <div
          key={v.num}
          className="value-row"
          style={{
            display: "grid",
            gridTemplateColumns: "80px 1fr 400px",
            alignItems: "center",
            gap: 40,
            borderTop: "1px solid rgba(139,107,74,0.15)",
            padding: "48px 0",
            opacity: 0,
            transform: "translateX(-40px)",
            transition:
              "opacity 0.8s cubic-bezier(0.22,1,0.36,1), transform 0.8s cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          {/* Number */}
          <span
            className="section-label"
            style={{ color: "var(--burgundy)", fontSize: "1rem" }}
          >
            {v.num}
          </span>

          {/* Text */}
          <div>
            <h3
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(2rem,4vw,3rem)",
                color: "var(--charcoal)",
                marginBottom: 16,
                lineHeight: 1,
              }}
            >
              {v.title}
            </h3>
            <p
              style={{
                color: "var(--muted-brown)",
                fontSize: "1rem",
                lineHeight: 1.75,
                maxWidth: 560,
              }}
            >
              {v.desc}
            </p>
          </div>

          {/* Image */}
          <div
            className="img-zoom"
            style={{
              overflow: "hidden",
              background: "var(--champagne)",
              height: 240,
            }}
          >
            <img
              src={v.img}
              alt={v.title}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>
      ))}
      <div style={{ borderTop: "1px solid rgba(139,107,74,0.15)" }} />
    </div>
  )
}

export default function About() {
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const r1 = useReveal(),
    r2 = useReveal(),
    r3 = useReveal(),
    r4 = useReveal()

  return (
    <div>
      {/* ── HERO — split screen ── */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          minHeight: "100vh",
          background: "var(--charcoal)",
        }}
        className="about-hero-grid"
      >
        {/* Left: image */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            background: "var(--deep-brown)",
          }}
          className="img-zoom"
        >
          <img
            src={I.runway1}
            alt="Fashion studio"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.8,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to right, transparent 70%, rgba(17,16,16,0.5))",
            }}
          />
        </div>
        {/* Right: text */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "120px 64px 80px",
            background: "var(--charcoal)",
          }}
        >
          <p
            className="section-label animate-fade-up delay-200"
            style={{ color: "var(--muted-brown)", marginBottom: 24 }}
          >
            ABOUT / 01
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.9,
              letterSpacing: "-0.01em",
            }}
            className="animate-fade-up delay-400"
          >
            <span
              style={{ display: "block", fontSize: "clamp(4rem,10vw,9rem)" }}
            >
              THE
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,10vw,9rem)" }}
            >
              STORY
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,10vw,9rem)" }}
            >
              BEHIND
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(3rem,7vw,6rem)",
                color: "var(--champagne)",
                fontStyle: "italic",
              }}
            >
              AAUJAR.
            </span>
          </h1>
        </div>
      </section>

      {/* ── OUR STORY ── */}
      <section
        style={{ background: "var(--warm-white)", padding: "100px 40px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <div
            ref={r1}
            className="reveal"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 80,
              alignItems: "center",
              marginBottom: 80,
            }}
          >
            <div>
              <p
                className="section-label"
                style={{ color: "var(--muted-brown)", marginBottom: 20 }}
              >
                OUR STORY
              </p>
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "clamp(1.4rem,2.5vw,2rem)",
                  color: "var(--charcoal)",
                  lineHeight: 1.4,
                  marginBottom: 28,
                }}
              >
                Aaujar by Ajita was born from a single conviction: that fashion
                design education in Nepal should feel as bold, creative and
                culturally alive as Nepal itself.
              </p>
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: "0.95rem",
                  lineHeight: 1.8,
                  marginBottom: 20,
                }}
              >
                Aaujar by Ajita is a creative fashion design academy built
                around individuality, craftsmanship, creativity and contemporary
                fashion. We believe fashion education should not just teach
                technique — it should teach students to think like designers.
              </p>
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: "0.95rem",
                  lineHeight: 1.8,
                }}
              >
                We bring together traditional Nepali inspiration and
                contemporary design thinking to create a space where students
                can explore, experiment and build their own design identity. Our
                studio is a place of serious creative work — and also of
                curiosity, joy and exploration.
              </p>
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.designers3}
                alt="Fashion designers collaborating"
                style={{ width: "100%", height: "500px", objectFit: "cover" }}
              />
            </div>
          </div>
          {/* 3-image strip */}
          <div
            ref={r2}
            className="reveal"
            style={{
              display: "grid",
              gridTemplateColumns: "1.5fr 1fr 1fr",
              gap: 6,
            }}
          >
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.studio}
                alt="Fashion studio"
                style={{ width: "100%", height: 360, objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.pattern}
                alt="Pattern making"
                style={{ width: "100%", height: 360, objectFit: "cover" }}
              />
            </div>
            <div
              className="img-zoom"
              style={{ overflow: "hidden", background: "var(--champagne)" }}
            >
              <img
                src={I.sketch}
                alt="Fashion sketches"
                style={{ width: "100%", height: 360, objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── ABOUT AJITA ── */}
      <section
        style={{
          background: "var(--charcoal)",
          padding: "100px 0",
          overflow: "hidden",
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
          <div
            ref={r3}
            className="reveal"
            style={{
              display: "grid",
              gridTemplateColumns: "1.2fr 1fr",
              gap: 0,
              alignItems: "stretch",
            }}
          >
            {/* Images composition */}
            <div style={{ position: "relative" }}>
              <div
                className="img-zoom"
                style={{
                  overflow: "hidden",
                  background: "var(--deep-brown)",
                  height: 640,
                }}
              >
                <img
                  src={I.founder}
                  alt="Ajita, Founder"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top",
                    opacity: 0.85,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(26,23,24,0.6) 0%, transparent 60%)",
                  }}
                />
              </div>
              <div style={{ position: "absolute", bottom: 28, left: 28 }}>
                <span
                  className="font-signature"
                  style={{
                    color: "var(--ivory)",
                    fontSize: "3.5rem",
                    opacity: 0.75,
                  }}
                >
                  Ajita
                </span>
              </div>
              {/* Small supporting image */}
              <div
                className="img-zoom hidden lg:block"
                style={{
                  position: "absolute",
                  top: 40,
                  right: -40,
                  width: "45%",
                  height: 240,
                  overflow: "hidden",
                  background: "var(--deep-brown)",
                  border: "3px solid var(--charcoal)",
                }}
              >
                <img
                  src={I.sewing2}
                  alt="Sewing"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.8,
                  }}
                />
              </div>
            </div>
            {/* Text */}
            <div
              className="ajita-copy"
              style={{
                background: "var(--off-black)",
                padding: "60px 56px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <p
                className="section-label"
                style={{ color: "var(--champagne)", marginBottom: 4 }}
              >
                FOUNDER · DESIGNER · MENTOR
              </p>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--ivory)",
                  fontSize: "clamp(4rem,8vw,8rem)",
                  lineHeight: 0.9,
                  letterSpacing: "-0.02em",
                  marginBottom: 32,
                }}
              >
                AJITA
              </h2>
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--champagne)",
                  fontSize: "1.1rem",
                  fontStyle: "italic",
                  marginBottom: 24,
                }}
              >
                &ldquo;CRAFTED WITH VISION.&rdquo;
              </p>
              <div
                style={{
                  width: 32,
                  height: 1,
                  background: "var(--muted-brown)",
                  marginBottom: 24,
                }}
              />
              <p
                className="ajita-description"
                style={{
                  color: "var(--champagne)",
                  fontSize: "0.95rem",
                  lineHeight: 1.8,
                  opacity: 0.75,
                  marginBottom: 16,
                }}
              >
                Ajita is a fashion designer and educator who brings Nepali
                textile heritage into contemporary design.
                <span className="ajita-description-extra">
                  {" "}
                  With years of experience in fashion and education, she founded
                  Aaujar as a space where creative thinking meets meticulous
                  craft.
                </span>
              </p>
              <p
                className="ajita-description-secondary"
                style={{
                  color: "var(--champagne)",
                  fontSize: "0.95rem",
                  lineHeight: 1.8,
                  opacity: 0.75,
                  marginBottom: 32,
                }}
              >
                Her teaching philosophy is simple: understand your materials,
                trust your instincts and never stop questioning. She believes
                great designers are not made by trends — they are made by
                self-awareness, cultural depth and the willingness to
                experiment.
              </p>
              <button
                onClick={() => go("/contact")}
                className="btn-ghost"
                style={{
                  color: "var(--champagne)",
                  borderColor: "var(--muted-brown)",
                  width: "fit-content",
                }}
              >
                CONNECT WITH AJITA →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR VALUES ── */}
      <section style={{ background: "var(--ivory)", padding: "100px 40px" }}>
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 12 }}
          >
            OUR VALUES
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem,4vw,3.5rem)",
              color: "var(--charcoal)",
              marginBottom: 60,
            }}
          >
            WHAT WE BELIEVE IN.
          </h2>
          <ValuesRows />
        </div>
      </section>

      {/* ── NEPAL × AAUJAR ── */}
      <section
        style={{
          background: "var(--charcoal)",
          padding: "100px 40px",
          overflow: "hidden",
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 80,
              alignItems: "center",
              marginBottom: 60,
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--ivory)",
                  fontSize: "clamp(4rem,10vw,9rem)",
                  lineHeight: 0.88,
                  letterSpacing: "-0.02em",
                  marginBottom: 24,
                }}
              >
                ROOTED
                <br />
                <span style={{ color: "var(--champagne)" }}>IN NEPAL.</span>
              </h2>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  color: "var(--champagne)",
                  fontSize: "0.95rem",
                  letterSpacing: "0.2em",
                  opacity: 0.65,
                }}
              >
                REIMAGINED FOR TOMORROW.
              </p>
            </div>
            <p
              style={{
                color: "var(--champagne)",
                fontSize: "0.9rem",
                lineHeight: 1.8,
                opacity: 0.7,
              }}
            >
              Dhaka weaves, Newari architecture, traditional silhouettes and
              generations of handmade craftsmanship — we draw from all of this,
              not to replicate the past, but to carry it forward with a new
              design sensibility. Nepal is not just our location. It is our
              source material.
            </p>
          </div>
          {/* 6-image grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6,1fr)",
              gap: 4,
            }}
          >
            {HERITAGE_IMGS.map((src, i) => (
              <div
                key={i}
                className="img-zoom"
                style={{
                  overflow: "hidden",
                  background: "var(--deep-brown)",
                  height: i % 2 === 0 ? 280 : 200,
                  alignSelf: i % 2 === 0 ? "flex-end" : "flex-start",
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
