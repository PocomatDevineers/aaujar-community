import { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router"
import SmartImage from "@/shared/components/SmartImage"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { optimizedImageUrl } from "@/shared/utils/url"

const LINKS = [
  { label: "HOME", path: "/" },
  { label: "ABOUT US", path: "/about" },
  { label: "COURSES", path: "/courses" },
  { label: "STUDENT WORK", path: "/student-work" },
  { label: "SHOP", path: "/shop" },
  { label: "GALLERY", path: "/gallery" },
  { label: "JOURNAL", path: "/journal" },
  { label: "CONTACT", path: "/contact" },
]

type NavProps = {
  theme: "light" | "dark"
  onToggleTheme: () => void
}

export default function Nav({ theme, onToggleTheme }: NavProps) {
  const { settings: business } = useSiteData()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 80)
    window.addEventListener("scroll", handler)
    handler()
    return () => window.removeEventListener("scroll", handler)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [mobileOpen])

  const go = (path: string) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }

  const ivory = "#F8F4EE"
  const charcoal = "var(--charcoal)"
  const champagne = "#E8D5B0"
  const mutedBrown = "var(--muted-brown)"

  const logoColor = scrolled ? charcoal : ivory
  const byColor = scrolled ? mutedBrown : champagne
  const linkColor = scrolled ? charcoal : ivory
  const hBg = scrolled
    ? theme === "dark"
      ? "rgba(23,21,22,0.97)"
      : "rgba(248,244,238,0.97)"
    : "rgba(17,16,16,0.42)"
  const hBorder = scrolled
    ? "1px solid rgba(139,107,74,0.2)"
    : "1px solid rgba(255,255,255,0.06)"

  return (
    <>
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: scrolled ? "62px" : "78px",
          background: hBg,
          backdropFilter: scrolled ? "blur(10px)" : "none",
          borderBottom: hBorder,
          boxShadow: scrolled ? "0 1px 20px rgba(26,23,24,0.07)" : "none",
          transition:
            "height 0.4s cubic-bezier(0.22,1,0.36,1), background 0.45s ease, border-color 0.4s ease, box-shadow 0.4s ease",
        }}
      >
        <div
          style={{
            maxWidth: 1440,
            margin: "0 auto",
            padding: "0 clamp(16px,4vw,40px)",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <button
            onClick={() => go("/")}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 1,
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {scrolled ? (
              <SmartImage
                src={optimizedImageUrl(business.logo, 120)}
                alt={`${business.name} — Fashion Design Academy`}
                style={{
                  height: scrolled ? "40px" : "50px",
                  width: "auto",
                  transition: "height 0.4s ease",
                }}
              />
            ) : (
              <>
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "21px",
                    fontWeight: 700,
                    letterSpacing: "0.24em",
                    color: logoColor,
                    lineHeight: 1,
                    transition: "all 0.4s ease",
                  }}
                >
                  AAUJAR
                </span>
                <span
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "8.5px",
                    fontWeight: 400,
                    letterSpacing: "0.4em",
                    color: byColor,
                    lineHeight: 1,
                    textTransform: "uppercase",
                    transition: "all 0.4s ease",
                  }}
                >
                  BY AJITA
                </span>
              </>
            )}
          </button>

          {/* Desktop nav */}
          <nav
            className="nav-desktop"
            style={{ alignItems: "center", gap: "28px" }}
            aria-label="Primary navigation"
          >
            {LINKS.map(({ label, path }) => {
              const isActive = location.pathname === path
              const isHov = hovered === path
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => go(path)}
                  title={`Go to ${label.charAt(0) + label.slice(1).toLowerCase()}`}
                  onMouseEnter={() => setHovered(path)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "11.5px",
                    fontWeight: 500,
                    letterSpacing: "0.16em",
                    color: linkColor,
                    opacity: hovered && !isHov ? 0.4 : 1,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px 0",
                    position: "relative",
                    transition: "opacity 0.22s ease",
                  }}
                >
                  {label}
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      height: "1px",
                      background: scrolled ? charcoal : champagne,
                      width: isHov || isActive ? "100%" : "0%",
                      transition: "width 0.3s cubic-bezier(0.22,1,0.36,1)",
                    }}
                  />
                </button>
              )
            })}
          </nav>

          {/* Enroll + hamburger */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="customer-theme-toggle"
              onClick={onToggleTheme}
              title={`Switch website to ${
                theme === "light" ? "dark" : "light"
              } appearance`}
              aria-label={`Switch website to ${
                theme === "light" ? "dark" : "light"
              } appearance`}
              style={{
                color: linkColor,
                borderColor: scrolled
                  ? "var(--border-light)"
                  : "rgba(248,244,238,0.45)",
              }}
            >
              {theme === "light" ? (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
                </svg>
              ) : (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => go("/admission")}
              className="nav-enroll items-center gap-1.5"
              title="Go to admission"
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  scrolled ? charcoal : ivory
                ;(e.currentTarget as HTMLButtonElement).style.color = scrolled
                  ? ivory
                  : charcoal
                ;((e.currentTarget as HTMLButtonElement).querySelector(
                  ".arr",
                ) as HTMLElement).style.transform = "translate(3px,-3px)"
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.background =
                  "transparent"
                ;(e.currentTarget as HTMLButtonElement).style.color = linkColor
                ;((e.currentTarget as HTMLButtonElement).querySelector(
                  ".arr",
                ) as HTMLElement).style.transform = "translate(0,0)"
              }}
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "11.5px",
                fontWeight: 500,
                letterSpacing: "0.16em",
                color: linkColor,
                background: "transparent",
                border: `1px solid ${scrolled ? charcoal : ivory}`,
                padding: "10px 22px",
                cursor: "pointer",
                alignItems: "center",
                gap: 6,
                transition:
                  "background 0.3s ease, color 0.3s ease, border-color 0.3s ease",
              }}
            >
              ENROLL NOW
              <span
                className="arr"
                style={{
                  display: "inline-block",
                  fontSize: "11px",
                  transition: "transform 0.3s cubic-bezier(0.22,1,0.36,1)",
                }}
              >
                ↗
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="nav-toggle"
              title="Open navigation menu"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 4,
                color: linkColor,
              }}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              <svg
                width="24"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <line x1="0" y1="1" x2="24" y2="1" />
                <line x1="0" y1="8" x2="24" y2="8" />
                <line x1="0" y1="15" x2="24" y2="15" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "var(--charcoal)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 48,
            }}
          >
            <div style={{ background: "var(--ivory)", padding: "8px 12px" }}>
              <SmartImage
                src={optimizedImageUrl(business.logo, 120)}
                alt={business.name}
                style={{ height: "46px", width: "auto", display: "block" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="button"
                className="customer-theme-toggle mobile"
                onClick={onToggleTheme}
                title={`Switch website to ${
                  theme === "light" ? "dark" : "light"
                } appearance`}
                aria-label={`Switch website to ${
                  theme === "light" ? "dark" : "light"
                } appearance`}
              >
                {theme === "light" ? (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
                  </svg>
                ) : (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                title="Close navigation menu"
                aria-label="Close navigation menu"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: ivory,
                  padding: 4,
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <line x1="3" y1="3" x2="19" y2="19" />
                  <line x1="19" y1="3" x2="3" y2="19" />
                </svg>
              </button>
            </div>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            {LINKS.map(({ label, path }, i) => (
              <button
                key={path}
                type="button"
                onClick={() => go(path)}
                className="mobile-nav-link"
                title={`Go to ${label.charAt(0) + label.slice(1).toLowerCase()}`}
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: ivory,
                  fontWeight: 600,
                  textAlign: "left",
                  background: "none",
                  border: "none",
                  borderBottom: "1px solid rgba(139,107,74,0.15)",
                  cursor: "pointer",
                  letterSpacing: "0.04em",
                  opacity: 0,
                  animation: `fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) ${i * 0.06 + 0.04}s both`,
                }}
              >
                {label.charAt(0) + label.slice(1).toLowerCase()}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => go("/admission")}
            title="Go to admission"
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.2em",
              color: charcoal,
              background: ivory,
              border: "none",
              padding: "16px 32px",
              cursor: "pointer",
              marginTop: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            ENROLL NOW ↗
          </button>
        </div>
      )}
    </>
  )
}
