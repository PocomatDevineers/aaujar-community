import { useEffect, useRef } from "react"
import instituteLogo from "@/assets/pocomat institute.jpeg"
import devineersLogo from "@/assets/Pocomat devineers.jpeg"
import "./OrganisationsAndContributor.css"

function useRevealGroup() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>(".reveal"))
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        items.forEach((item, index) =>
          setTimeout(() => item.classList.add("visible"), index * 120),
        )
        obs.disconnect()
      },
      { threshold: 0.12 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

const ORGANISATIONS = [
  {
    name: "POCOMAT Institute",
    role: "Education Partner",
    logo: instituteLogo,
    href: "https://pocomat.com/computeracademy-home",
  },
  {
    name: "POCOMAT Devineers",
    role: "Creative Partner",
    logo: devineersLogo,
    href: "https://pocomat.com/pocomatdevineers-home",
  },
]

const CONTRIBUTORS = [
  {
    name: "Ankit Ale",
    role: "Developer · Backend · DB",
    href: "https://www.linkedin.com/in/fire-gamer-a08989333/",
  },
  {
    name: "Sukriti Aryal",
    role: "Frontend Developer",
    href: "https://www.facebook.com/sukriti.aryal.94",
  },
  {
    name: "Manoj Sunar",
    role: "Developer · DB · Deployment",
    href: "https://github.com/ManojSunar",
  },
]

export default function OrganisationsAndContributor() {
  const partnersRef = useRevealGroup()
  const contributorsRef = useRevealGroup()

  return (
    <>
      <section className="home-partners" aria-labelledby="partners-title">
        <div ref={partnersRef} className="home-partners-inner">
          <div className="home-partners-copy reveal">
            <p className="section-label">OUR PARTNERS / 02</p>
            <h2 id="partners-title">
              We grow through meaningful collaboration.
            </h2>
            <p>
              AAUJAR works alongside organisations that share our belief in
              creative education, thoughtful design and opportunities for the
              next generation of makers.
            </p>
            <div>
              <span />
              <p>SHARED VISION · CREATIVE FUTURES</p>
            </div>
          </div>
          <div className="home-partners-logos" aria-label="AAUJAR partners">
            {ORGANISATIONS.map((organisation, index) => (
              <article key={organisation.name} className="reveal">
                <span aria-hidden="true">0{index + 1}</span>
                <a
                  href={organisation.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${organisation.name} website`}
                >
                  <img
                    src={organisation.logo}
                    alt={`${organisation.name} logo`}
                    width={225}
                    height={225}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <p>{organisation.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="global-contributors"
        aria-labelledby="contributors-title"
      >
        <div ref={contributorsRef} className="global-contributors-inner">
          <div className="global-contributors-title reveal">
            <p className="section-label">DIGITAL TEAM</p>
            <h2 id="contributors-title">Meet the contributors</h2>
          </div>
          <div className="global-contributors-list">
            {CONTRIBUTORS.map((contributor) => (
              <article key={contributor.name} className="reveal">
                <span aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  >
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 21c.6-5 2.9-7.5 7-7.5s6.4 2.5 7 7.5" />
                  </svg>
                </span>
                <div>
                  <h3>{contributor.name}</h3>
                  <p>{contributor.role}</p>
                  <a
                    href={contributor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${contributor.name} profile`}
                  >
                    PROFILE LINK ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
