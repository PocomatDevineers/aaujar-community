import { useState } from "react"
import { useNavigate } from "react-router"
import { I } from "@/shared/data/data"
import {
  useSiteData,
  type GalleryItem,
} from "@/shared/context/SiteDataContext"
import EmptyState from "@/shared/components/EmptyState"
import Pagination from "@/shared/components/Pagination"
import SmartImage from "@/shared/components/SmartImage"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

const ITEMS_PER_PAGE = 9

export default function Gallery() {
  const navigate = useNavigate()
  const { galleryItems: items, galleryCategories, mergeCategories } =
    useSiteData()
  const [active, setActive] = useState("ALL")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null)
  const lightboxRef = useModalA11y<HTMLDivElement>(
    () => setLightbox(null),
    Boolean(lightbox),
  )
  const categories = [
    "ALL",
    ...mergeCategories(
      galleryCategories,
      items.map((item) => item.cat),
    ),
  ]
  const filtered = items.filter((item) => {
    const matchesCategory = active === "ALL" || item.cat === active
    const term = search.trim().toLowerCase()
    return (
      matchesCategory &&
      (!term || `${item.title} ${item.cat}`.toLowerCase().includes(term))
    )
  })
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const visibleItems = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  )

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
          src={I.runway4}
          alt="The Archive"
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
            background: "rgba(0,0,0,0.4)",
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
            THE AAUJAR ARCHIVE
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
              style={{ display: "block", fontSize: "clamp(5rem,14vw,13rem)" }}
            >
              SEE
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(5rem,14vw,13rem)",
                color: "var(--champagne)",
              }}
            >
              THE
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(5rem,14vw,13rem)" }}
            >
              PROCESS.
            </span>
          </h1>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ background: "var(--ivory)", padding: "48px 40px 0" }}>
        <div className="gallery-discovery">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setActive(c)
                  setPage(1)
                }}
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "9.5px",
                  fontWeight: 500,
                  letterSpacing: "0.18em",
                  padding: "10px 18px",
                  cursor: "pointer",
                  background: active === c ? "var(--charcoal)" : "transparent",
                  color: active === c ? "var(--ivory)" : "var(--muted-brown)",
                  border: `1px solid ${
                    active === c ? "var(--charcoal)" : "rgba(139,107,74,0.25)"
                  }`,
                  transition: "all 0.25s ease",
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="collection-search">
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="5.5" />
              <line x1="13" y1="13" x2="18" y2="18" />
            </svg>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search the archive..."
              aria-label="Search gallery"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("")
                  setPage(1)
                }}
                aria-label="Clear gallery search"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── MASONRY GALLERY ── */}
      <section
        style={{ background: "var(--ivory)", padding: "32px 40px 80px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          <div style={{ columns: "3", columnGap: "6px" }}>
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="group"
                style={{
                  breakInside: "avoid",
                  marginBottom: 6,
                  position: "relative",
                  overflow: "hidden",
                  cursor: "pointer",
                  background: "var(--champagne)",
                }}
                onClick={() => setLightbox(item)}
              >
                <SmartImage
                  src={item.src}
                  alt={item.title}
                  style={{
                    width: "100%",
                    objectFit: "cover",
                    display: "block",
                    height: item.h === 2 ? "480px" : "280px",
                    transition: "transform 0.7s cubic-bezier(0.22,1,0.36,1)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.06)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                />
                {item.productId && (
                  <span className="gallery-product-badge">PRODUCT LINKED</span>
                )}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(17,16,16,0)",
                    transition: "background 0.4s",
                  }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLElement).style.background =
                      "rgba(17,16,16,0.55)"
                    const label = e.currentTarget.parentElement?.querySelector(
                      ".gallery-label",
                    ) as HTMLElement | null
                    if (label) label.style.opacity = "1"
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLElement).style.background =
                      "rgba(17,16,16,0)"
                    const label = e.currentTarget.parentElement?.querySelector(
                      ".gallery-label",
                    ) as HTMLElement | null
                    if (label) label.style.opacity = "0"
                  }}
                />
                <div
                  className="gallery-label"
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "14px 14px",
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
                      fontSize: "0.9rem",
                    }}
                  >
                    {item.title}
                  </p>
                  {item.productId && (
                    <p
                      className="section-label"
                      style={{ color: "var(--champagne)", marginTop: 8 }}
                    >
                      VIEW PRODUCT →
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <EmptyState
              label={search ? "NO SEARCH RESULTS" : "EMPTY ARCHIVE"}
              title={
                search
                  ? `No images found for “${search}”.`
                  : "No images in this category yet."
              }
              message={
                search
                  ? "Try another title or category keyword."
                  : "New visual stories will be added to this archive soon."
              }
              actionLabel="VIEW ALL IMAGES"
              onAction={() => {
                setSearch("")
                setActive("ALL")
                setPage(1)
              }}
            />
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* ── LIGHTBOX ── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
          className="animate-fade-in"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            title="Close image preview"
            aria-label="Close image preview"
            style={{
              position: "absolute",
              top: 24,
              right: 32,
              background: "none",
              border: "none",
              color: "var(--ivory)",
              fontSize: "1.5rem",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
          <div
            ref={lightboxRef}
            tabIndex={-1}
            className="gallery-lightbox-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            onClick={(e) => e.stopPropagation()}
          >
            <SmartImage src={lightbox.src} alt={lightbox.title} />
            <div className="gallery-lightbox-caption">
              <div>
                <p className="section-label">{lightbox.cat}</p>
                <p id="gallery-lightbox-title">{lightbox.title}</p>
              </div>
              {lightbox.productId && (
                <button
                  type="button"
                  title="View linked product"
                  onClick={() =>
                    navigate(`/shop?product=${lightbox.productId}`)
                  }
                >
                  VIEW LINKED PRODUCT →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
