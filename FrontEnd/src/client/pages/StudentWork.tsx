import { useState } from "react"
import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { DEFAULT_STUDENT_WORKS } from "@/shared/data/studentWorks"
import { DEMO_DATA_ENABLED } from "@/shared/utils/demoData"
import Pagination from "@/shared/components/Pagination"
import SmartImage from "@/shared/components/SmartImage"

const WORKS_PER_PAGE = 12

export default function StudentWork() {
  const nav = useNavigate()
  const go = (p: string) => {
    nav(p)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }
  const { studentWorks } = useSiteData()
  const projects =
    DEMO_DATA_ENABLED && studentWorks.length < 7
      ? [
          ...studentWorks,
          ...DEFAULT_STUDENT_WORKS.filter(
            (demo) => !studentWorks.some((work) => work.slug === demo.slug),
          ).map((demo, index) => ({
            ...demo,
            num: String(studentWorks.length + index + 1).padStart(2, "0"),
          })),
        ]
      : studentWorks
  const [page, setPage] = useState(1)

  const allImages = projects.flatMap((project, projectIndex) =>
    project.images.slice(0, 2).map((src, imageIndex) => ({
      src,
      title: project.title,
      student: project.student,
      cat: project.category,
      slug: project.slug,
      size: ["tall", "wide", "small"][(projectIndex + imageIndex) % 3],
    })),
  )
  const totalPages = Math.max(1, Math.ceil(allImages.length / WORKS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const visibleImages = allImages.slice(
    (currentPage - 1) * WORKS_PER_PAGE,
    currentPage * WORKS_PER_PAGE,
  )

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
        }}
      >
        <img
          src={I.couturBeige}
          alt="Student garments"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.5,
          }}
          className="animate-hero-zoom"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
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
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
            }}
          >
            <span
              style={{ display: "block", fontSize: "clamp(5rem,14vw,13rem)" }}
            >
              MADE
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(5rem,14vw,13rem)",
                color: "var(--champagne)",
              }}
            >
              BY
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(5rem,14vw,13rem)" }}
            >
              STUDENTS.
            </span>
          </h1>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginTop: 24 }}
          >
            STUDENT WORK / 03
          </p>
        </div>
      </section>

      {/* ── EDITORIAL PORTFOLIO ── */}
      <section
        style={{ background: "var(--warm-white)", padding: "80px 40px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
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
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(2rem,4vw,3.5rem)",
                color: "var(--charcoal)",
              }}
            >
              EDITORIAL PORTFOLIO
            </h2>
            <p
              style={{
                color: "var(--muted-brown)",
                fontSize: "0.8rem",
                maxWidth: 300,
                lineHeight: 1.6,
              }}
            >
              An exhibition of student work from across our courses — from first
              sketches to finished garments.
            </p>
          </div>

          {/* Masonry-style grid */}
          <div
            style={{ columns: "4", columnGap: "6px" }}
            className="student-masonry"
          >
            {visibleImages.map((item, i) => (
              <div
                key={i}
                className="group"
                style={{
                  breakInside: "avoid",
                  marginBottom: 6,
                  position: "relative",
                  overflow: "hidden",
                  cursor: "pointer",
                  background: "var(--champagne)",
                }}
                onClick={() => go(`/student-work/${item.slug}`)}
              >
                <SmartImage
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  style={{
                    width: "100%",
                    objectFit: "cover",
                    display: "block",
                    height:
                      item.size === "tall"
                        ? "520px"
                        : item.size === "wide"
                          ? "300px"
                          : "220px",
                    transition: "transform 0.7s cubic-bezier(0.22,1,0.36,1)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.06)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(17,16,16,0)",
                    transition: "background 0.4s ease",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = "rgba(17,16,16,0.65)"
                    ;(el.nextElementSibling as HTMLElement).style.opacity = "1"
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = "rgba(17,16,16,0)"
                    ;(el.nextElementSibling as HTMLElement).style.opacity = "0"
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "16px 14px",
                    opacity: 0,
                    transition: "opacity 0.4s ease",
                    pointerEvents: "none",
                  }}
                >
                  <p
                    className="section-label"
                    style={{ color: "var(--champagne)", marginBottom: 4 }}
                  >
                    {item.cat}
                  </p>
                  <p
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--ivory)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {item.title}
                  </p>
                  <p
                    style={{
                      color: "var(--champagne)",
                      fontSize: "0.7rem",
                      opacity: 0.7,
                      marginTop: 2,
                    }}
                  >
                    {item.student}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* ── PROJECT highlights ── */}
      <section style={{ background: "var(--ivory)", padding: "80px 40px" }}>
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 40 }}
          >
            FEATURED PROJECTS
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {projects.slice(0, 4).map((p) => (
              <div
                key={p.slug}
                onClick={() => go(`/student-work/${p.slug}`)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "60px 1fr 280px auto",
                  alignItems: "center",
                  gap: 32,
                  borderTop: "1px solid rgba(139,107,74,0.15)",
                  padding: "32px 0",
                  cursor: "pointer",
                  transition: "padding 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.paddingLeft = "12px"
                }}
                onMouseOut={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.paddingLeft = "0"
                }}
              >
                <span
                  className="section-label"
                  style={{ color: "var(--muted-brown)" }}
                >
                  PROJECT {p.num}
                </span>
                <div>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--charcoal)",
                      fontSize: "clamp(1.2rem,2.5vw,2rem)",
                    }}
                  >
                    {p.title}
                  </h3>
                  <p
                    className="section-label"
                    style={{ color: "var(--muted-brown)", marginTop: 4 }}
                  >
                    BY {p.student.toUpperCase()}
                  </p>
                </div>
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", opacity: 0.6 }}
                >
                  {p.category}
                </p>
                <div
                  className="img-zoom"
                  style={{
                    width: 100,
                    height: 100,
                    overflow: "hidden",
                    background: "var(--champagne)",
                  }}
                >
                  <SmartImage
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              </div>
            ))}
            <div style={{ borderTop: "1px solid rgba(139,107,74,0.15)" }} />
          </div>
        </div>
      </section>
    </div>
  )
}
