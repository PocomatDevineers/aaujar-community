// ─── Shared image library ─────────────────────────────────────────
const U = "https://images.unsplash.com/photo-"
const F = "https://images.unsplash.com/flagged/photo-"

// Above-the-fold hero image: serve a responsive, compressed variant per
// viewport width so the LCP image downloads smaller and faster.
const heroPhoto = U + "1664076458686-3449062080ac"
const heroImage = (width: number) =>
  `${heroPhoto}?w=${width}&h=${Math.round(width * 0.625)}&fit=crop&auto=format&q=60`
export const HERO_IMAGE_SRCSET = [
  [768, 480],
  [1280, 800],
  [1920, 1200],
]
  .map(([width]) => `${heroImage(width)} ${width}w`)
  .join(", ")
export const HERO_IMAGE_URL = heroImage(1920)

// Downscale an Unsplash URL to a smaller width while keeping its aspect ratio.
// Used for images rendered far smaller than their source resolution.
export function resizeImage(url: string, width: number) {
  const widthMatch = url.match(/[?&]w=(\d+)/)
  if (!widthMatch) return url
  const originalWidth = Number(widthMatch[1])
  const heightMatch = url.match(/[?&]h=(\d+)/)
  const ratio = heightMatch ? Number(heightMatch[1]) / originalWidth : 0.75
  return url
    .replace(/([?&])w=\d+/, `$1w=${width}`)
    .replace(/([?&])h=\d+/, `$1h=${Math.round(width * ratio)}`)
}

export const I = {
  // models / editorial
  hero1: HERO_IMAGE_URL,
  modelWhite:
    U + "1659522761084-79196b64abe4?w=900&h=1200&fit=crop&auto=format",
  modelBlack:
    U + "1575354196644-9de51010f481?w=900&h=1200&fit=crop&auto=format",
  modelGreen:
    U + "1653152707179-125e4e184a0b?w=900&h=1200&fit=crop&auto=format",
  modelRed: U + "1664515226058-03952a19bd76?w=900&h=1200&fit=crop&auto=format",
  modelBeige:
    U + "1616348490852-d80c545b4f79?w=900&h=1200&fit=crop&auto=format",
  modelWD: U + "1613909671501-f9678ffc1d33?w=900&h=1200&fit=crop&auto=format",
  modelWS: U + "1571924848943-25c2c95bbb4b?w=900&h=1200&fit=crop&auto=format",
  modelWS2: F + "1553277004-39d655b57262?w=900&h=1200&fit=crop&auto=format",
  couturMaroon:
    U + "1568252542512-9fe8fe9c87bb?w=900&h=1200&fit=crop&auto=format",
  couturBlack:
    U + "1568251188392-ae32f898cb3b?w=900&h=1200&fit=crop&auto=format",
  couturBeige: U + "1551621955-fa07d4b1376b?w=900&h=1200&fit=crop&auto=format",
  couturDisp:
    U + "1715852700550-6436320162e6?w=700&h=1000&fit=crop&auto=format",
  couturDisp2:
    U + "1718871729636-887b3d2359ae?w=700&h=1000&fit=crop&auto=format",
  heritage: U + "1627117204847-ec306fe712bb?w=1400&h=900&fit=crop&auto=format",
  cta: U + "1508964801641-4b2410705b73?w=900&h=1200&fit=crop&auto=format",
  founder: U + "1629511565591-a1d494ad6c58?w=900&h=1100&fit=crop&auto=format",
  // runway
  runway1: U + "1543728069-a3f97c5a2f32?w=1400&h=900&fit=crop&auto=format",
  runway2: U + "1733322992706-1210ca79f4df?w=1400&h=900&fit=crop&auto=format",
  runway3: U + "1733322991133-2de13aa12c57?w=900&h=1200&fit=crop&auto=format",
  runway4: U + "1603122630570-7fd434d470d0?w=900&h=1200&fit=crop&auto=format",
  // studio / craft
  intro: U + "1606501126768-b78d4569d3f9?w=900&h=700&fit=crop&auto=format",
  sewing: U + "1626784579980-db39c1a13aa9?w=700&h=900&fit=crop&auto=format",
  sewingMach: U + "1605002619330-080580537d72?w=700&h=900&fit=crop&auto=format",
  sewingAtlr: U + "1673201229733-69d19c5c4a87?w=900&h=700&fit=crop&auto=format",
  sewing2: U + "1699570046899-dcd5bb4c803d?w=700&h=900&fit=crop&auto=format",
  studio: U + "1680835099030-9c7532f744f1?w=1200&h=700&fit=crop&auto=format",
  designers1:
    U + "1753162658449-e0f19e1a4cfc?w=1200&h=700&fit=crop&auto=format",
  designers2: U + "1753162658307-a2fdbb4c8a67?w=900&h=700&fit=crop&auto=format",
  designers3: U + "1753162658596-2ccba5e4246a?w=900&h=700&fit=crop&auto=format",
  pinning: U + "1457972657980-4c9fddebec8d?w=700&h=500&fit=crop&auto=format",
  pattern: U + "1464699908537-0954e50791ee?w=900&h=600&fit=crop&auto=format",
  sketch: U + "1557777586-f6682739fcf3?w=700&h=900&fit=crop&auto=format",
  sketchFull: U + "1586447795212-b8ea5253ac2c?w=700&h=900&fit=crop&auto=format",
  sketchFash: U + "1591926870242-9b01d19110d0?w=700&h=900&fit=crop&auto=format",
  // fabric / texture
  fabric1: U + "1672642919597-aaa50a2d328a?w=700&h=500&fit=crop&auto=format",
  fabric2: U + "1731504799594-d396af7e9920?w=700&h=500&fit=crop&auto=format",
  lace: U + "1740319256347-0cf3d86f7af8?w=700&h=500&fit=crop&auto=format",
  student1: U + "1624525005654-c828ed32950d?w=700&h=900&fit=crop&auto=format",
  traditional:
    U + "1605289355680-75fb41239154?w=1200&h=700&fit=crop&auto=format",
}

// ─── Course data ──────────────────────────────────────────────────
export const COURSES = [
  {
    slug: "foundation",
    num: "01",
    title: "Basic Fashion Design",
    tagline: "Every journey begins here.",
    image: I.sketch,
    heroImage: I.designers1,
    duration: "6 Months",
    description:
      "For beginners who want to understand the fundamentals of fashion design — from sketching to fabric basics and garment understanding.",
    overview:
      "A foundational program introducing students to the language of fashion. You will develop essential skills and a creative foundation to begin your design journey.",
    learn: [
      "Fashion drawing and illustration basics",
      "Introduction to fabric and textiles",
      "Color theory and design principles",
      "Silhouette, proportion and fit",
      "Basic pattern understanding",
      "Portfolio building fundamentals",
    ],
    curriculum: [
      "Module 1: Design Fundamentals",
      "Module 2: Fashion Drawing",
      "Module 3: Fabric & Textiles",
      "Module 4: Color & Composition",
      "Module 5: Introduction to Construction",
      "Module 6: Portfolio Presentation",
    ],
    projects: [
      "Mood board and concept development",
      "Fashion illustration portfolio",
      "Fabric swatch study",
      "First garment construction",
    ],
    skills: [
      "Fashion illustration",
      "Fabric knowledge",
      "Design principles",
      "Creative thinking",
      "Portfolio presentation",
    ],
    careers: [
      "Fashion Design Assistant",
      "Styling Assistant",
      "Textile Research",
      "Fashion Communication",
    ],
    requirements:
      "No prior experience needed. Bring curiosity and passion for fashion.",
    outcomes:
      "A strong foundation in fashion design with a beginner portfolio.",
    admission: "Rolling admissions. Contact us to schedule a consultation.",
    images: [
      I.sketch,
      I.fabric1,
      I.sewing,
      I.pattern,
      I.fabric2,
      I.pinning,
      I.designers2,
      I.sewingMach,
    ],
  },
  {
    slug: "professional",
    num: "02",
    title: "Advanced Fashion Design",
    tagline: "From concept to collection.",
    image: I.pattern,
    heroImage: I.runway2,
    duration: "12 Months",
    description:
      "A comprehensive program covering design development, garment construction, textiles and styling for aspiring professionals.",
    overview:
      "This program bridges creative design thinking with technical garment construction. Students develop a full portfolio and industry-ready skills across four intensive terms.",
    learn: [
      "Advanced fashion illustration",
      "Garment construction and tailoring",
      "Textiles and material research",
      "Collection development",
      "Styling and presentation",
      "Industry practices and branding",
    ],
    curriculum: [
      "Term 1: Advanced Design Thinking",
      "Term 2: Garment Construction",
      "Term 3: Textiles & Materiality",
      "Term 4: Collection & Portfolio",
    ],
    projects: [
      "Capsule collection design",
      "Full garment construction project",
      "Textile research book",
      "Final portfolio presentation",
    ],
    skills: [
      "Technical construction",
      "Collection thinking",
      "Draping",
      "Presentation",
      "Brand development",
    ],
    careers: [
      "Fashion Designer",
      "Garment Technologist",
      "Stylist",
      "Collection Developer",
      "Fashion Brand Assistant",
    ],
    requirements: "Foundation course or equivalent experience recommended.",
    outcomes:
      "A professional portfolio, industry skills, and career readiness.",
    admission:
      "Two intakes per year — January and July. Apply 6 weeks in advance.",
    images: [
      I.pattern,
      I.sewing,
      I.sewingAtlr,
      I.modelBlack,
      I.fabric1,
      I.runway1,
      I.designers3,
      I.studio,
    ],
  },
  {
    slug: "couture",
    num: "03",
    title: "Full / Master Fashion Design",
    tagline: "For those who think beyond fashion.",
    image: I.lace,
    heroImage: I.couturMaroon,
    duration: "8 Months",
    description:
      "Advanced exploration of silhouettes, detailing, couture techniques and creative development for experienced designers.",
    overview:
      "An intensive advanced program for designers ready to push boundaries. Focus on couture craftsmanship, experimental silhouettes and personal creative voice.",
    learn: [
      "Couture sewing and hand-finishing",
      "Advanced draping and silhouette",
      "Embellishment and embroidery",
      "Research-driven design process",
      "Fashion storytelling",
      "Artistic experimentation",
    ],
    curriculum: [
      "Phase 1: Research & Concept",
      "Phase 2: Couture Techniques",
      "Phase 3: Advanced Draping",
      "Phase 4: Final Collection & Show",
    ],
    projects: [
      "Couture research lookbook",
      "Hand-finished garment",
      "Experimental draping series",
      "Final couture collection",
    ],
    skills: [
      "Couture hand sewing",
      "Advanced draping",
      "Embellishment",
      "Research methodology",
      "Collection presentation",
    ],
    careers: [
      "Couture Designer",
      "Costume Designer",
      "Fashion Art Director",
      "Collection Consultant",
      "Fashion Educator",
    ],
    requirements:
      "Professional Fashion Design course or equivalent portfolio required.",
    outcomes: "A couture-level collection and an advanced designer portfolio.",
    admission: "Limited seats. Portfolio review required for admission.",
    images: [
      I.lace,
      I.couturDisp,
      I.couturDisp2,
      I.modelWD,
      I.fabric2,
      I.pinning,
      I.runway3,
      I.couturBeige,
    ],
  },
]

// ─── Student projects ─────────────────────────────────────────────
export const PROJECTS = [
  {
    slug: "contemporary-silhouettes",
    num: "01",
    title: "Contemporary Silhouettes",
    student: "Anisha Gurung",
    course: "Professional Fashion Design",
    category: "FASHION DESIGN / COUTURE",
    image: I.modelGreen,
    heroImage: I.modelGreen,
    concept:
      "An exploration of how traditional Nepali silhouettes can be deconstructed and rebuilt for contemporary wearers.",
    inspiration:
      "Inspired by the architectural forms of Newari temples and the flowing lines of traditional dresses, interpreted through a modern structural lens.",
    images: [
      I.modelGreen,
      I.sketch,
      I.fabric1,
      I.sewing,
      I.pattern,
      I.lace,
      I.modelWhite,
      I.pinning,
    ],
  },
  {
    slug: "reimagining-dhaka",
    num: "02",
    title: "Reimagining Dhaka Fabrics",
    student: "Priya Shrestha",
    course: "Couture & Advanced Design",
    category: "TEXTILE & CONTEMPORARY WEAR",
    image: I.fabric1,
    heroImage: I.fabric1,
    concept:
      "Dhaka fabric — Nepal's most celebrated handwoven textile — reinterpreted as a contemporary fashion statement.",
    inspiration:
      "Traditional Dhaka weave patterns served as the starting point. The goal was to retain cultural identity while pushing the fabric into new contexts.",
    images: [
      I.fabric1,
      I.fabric2,
      I.traditional,
      I.heritage,
      I.sketch,
      I.modelRed,
      I.lace,
      I.pinning,
    ],
  },
  {
    slug: "monochrome-architecture",
    num: "03",
    title: "Monochrome Architecture",
    student: "Ritu Karmacharya",
    course: "Couture & Advanced Design",
    category: "STRUCTURAL TAILORING",
    image: I.modelBlack,
    heroImage: I.couturBlack,
    concept:
      "A study in volume, proportion and absence of color — exploring how black garments can carry strong architectural presence.",
    inspiration:
      "Inspired by brutalist architecture and the structural vocabulary of construction and concrete.",
    images: [
      I.modelBlack,
      I.couturBlack,
      I.couturDisp,
      I.sketch,
      I.pinning,
      I.pattern,
      I.sewing,
      I.couturDisp2,
    ],
  },
  {
    slug: "thread-and-identity",
    num: "04",
    title: "Thread & Identity",
    student: "Maya Thapa",
    course: "Textile & Embroidery",
    category: "EMBROIDERY & SURFACE DESIGN",
    image: I.lace,
    heroImage: I.lace,
    concept:
      "An embroidery series exploring personal and cultural identity through the language of stitch and surface.",
    inspiration:
      "Inspired by grandmother's hands — the invisible labor of needlework and the stories embedded in traditional Nepali embroidery.",
    images: [
      I.lace,
      I.fabric1,
      I.fabric2,
      I.pinning,
      I.traditional,
      I.heritage,
      I.fabric1,
      I.sketch,
    ],
  },
  {
    slug: "the-drape-study",
    num: "05",
    title: "The Drape Study",
    student: "Sabina Pradhan",
    course: "Pattern Making & Draping",
    category: "DRAPING & CONSTRUCTION",
    image: I.sewing,
    heroImage: I.sewingAtlr,
    concept:
      "A series of draped pieces exploring how a single length of fabric can be transformed into multiple forms without cutting.",
    inspiration:
      "Influenced by the way traditional saree and other draped garments carry dignity and fluidity simultaneously.",
    images: [
      I.sewing,
      I.sewingAtlr,
      I.sewing2,
      I.pattern,
      I.pinning,
      I.modelWhite,
      I.fabric1,
      I.intro,
    ],
  },
  {
    slug: "nepali-silhouette",
    num: "06",
    title: "Nepali Silhouette",
    student: "Kavita Rai",
    course: "Foundation in Fashion Design",
    category: "HERITAGE REINTERPRETATION",
    image: I.modelRed,
    heroImage: I.modelRed,
    concept:
      "A foundation project exploring how Nepali cultural dress codes can inform a contemporary wardrobe.",
    inspiration:
      "Research into Rana-era fashion, traditional festival dress and the intersection of modernity and heritage in Pokhara.",
    images: [
      I.modelRed,
      I.traditional,
      I.heritage,
      I.sketch,
      I.fabric2,
      I.modelWD,
      I.lace,
      I.sketchFull,
    ],
  },
]

// ─── Journal articles ──────────────────────────────────────────────
export const ARTICLES = [
  {
    slug: "future-of-nepali-fashion",
    title: "The Future of Nepali Fashion",
    category: "CULTURE",
    date: "September 2026",
    image: I.runway1,
    featured: true,
    excerpt:
      "Nepal's fashion scene is evolving rapidly. From Dhaka weaves to internationally trained designers returning home, the industry is at a turning point. We speak to designers, students and cultural voices shaping what comes next.",
    readTime: "8 min read",
    sections: [
      {
        heading: "A language of our own",
        body: "A new generation of Nepali designers is looking inward before looking outward. Traditional weaving, regional dress and local methods of making are becoming starting points for contemporary collections rather than references reserved for ceremonial wear.",
      },
      {
        heading: "Craft meeting possibility",
        body: "The future depends on thoughtful collaboration between artisans, designers and students. When technical knowledge is paired with curiosity, heritage can remain alive while taking on forms that speak clearly to the present.",
      },
    ],
  },
  {
    slug: "sketch-to-silhouette",
    title: "From Sketch to Silhouette",
    category: "PROCESS",
    date: "August 2026",
    image: I.sketch,
    featured: false,
    excerpt:
      "The journey from a line on paper to a finished garment is where ideas become real. We trace that journey step by step through the Aaujar studio.",
    readTime: "5 min read",
    sections: [
      {
        heading: "Begin with the idea",
        body: "Every garment starts with observation. Students collect references, study shape and movement, and sketch freely before choosing the lines that best express their concept. The first drawing is not a final answer; it is a question made visible.",
      },
      {
        heading: "Test, cut and refine",
        body: "The selected sketch moves into fabric through draping and pattern development. A toile allows proportion and fit to be tested before the final cloth is cut. Each fitting brings the silhouette closer to the original intention while leaving room for discoveries made by hand.",
      },
    ],
  },
  {
    slug: "art-of-pattern-making",
    title: "The Art of Pattern Making",
    category: "CRAFT",
    date: "July 2026",
    image: I.pattern,
    featured: false,
    excerpt:
      "Pattern making is the invisible architecture of every garment. Understanding it changes how you see fashion entirely.",
    readTime: "6 min read",
    sections: [
      {
        heading: "Structure beneath the surface",
        body: "A pattern translates a three-dimensional idea into precise pieces that can be cut and assembled. Grain, balance, ease and seam placement determine how a garment sits on the body long before its decorative details are considered.",
      },
      {
        heading: "Precision with intuition",
        body: "Good pattern making is both technical and creative. Measurements provide discipline, but repeated fittings teach the eye to recognise proportion. With practice, the pattern becomes a flexible tool for shaping volume, movement and character.",
      },
    ],
  },
  {
    slug: "nepali-textiles",
    title: "Understanding Nepali Textiles",
    category: "HERITAGE",
    date: "June 2026",
    image: I.fabric2,
    featured: false,
    excerpt:
      "From Dhaka weaves to Pashmina, Nepal's textile traditions hold centuries of design language waiting to be reinterpreted for contemporary fashion.",
    readTime: "7 min read",
    sections: [
      {
        heading: "Cloth that carries memory",
        body: "Nepali textiles communicate place through fibre, colour and rhythm. Dhaka patterns, handwoven allo and fine pashmina each reflect distinct materials and communities, carrying knowledge passed between makers over generations.",
      },
      {
        heading: "Designing with respect",
        body: "Working with heritage cloth begins with understanding how it was made and what it represents. Contemporary designers can then explore new scale, placement and silhouette without separating the material from the people and practices that give it meaning.",
      },
    ],
  },
  {
    slug: "design-identity",
    title: "Building Your Design Identity",
    category: "EDUCATION",
    date: "May 2026",
    image: I.sketchFull,
    featured: false,
    excerpt:
      "Your design identity is not something you find — it's something you build, slowly, through making mistakes and trusting your instincts.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Follow what returns",
        body: "A personal design language appears through repetition. Notice the colours, shapes, stories and construction methods you return to without being asked. These patterns reveal more about your point of view than any attempt to follow a trend.",
      },
      {
        heading: "Make enough to learn",
        body: "Identity grows through work, not waiting. Sketch, sample, edit and begin again. Some experiments will fail, but each one sharpens your judgement and helps you understand which choices feel genuinely yours.",
      },
    ],
  },
]
