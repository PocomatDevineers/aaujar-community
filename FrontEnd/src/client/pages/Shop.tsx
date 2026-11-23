import { useEffect, useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { I } from "@/shared/data/data"
import { storeProductInquiry } from "@/shared/data/inquiries"
import { useSiteData, type Product } from "@/shared/context/SiteDataContext"
import EmptyState from "@/shared/components/EmptyState"
import FieldError from "@/shared/components/FieldError"
import HoneypotField from "@/shared/components/HoneypotField"
import InlineStatus from "@/shared/components/InlineStatus"
import Pagination from "@/shared/components/Pagination"
import SmartImage from "@/shared/components/SmartImage"
import { useAsyncAction } from "@/shared/hooks/useAsyncAction"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

const U = "https://images.unsplash.com/photo-"
const WISHLIST_KEY = "aaujar-wishlist"
const PRODUCTS_PER_PAGE = 8
const EMPTY_INQUIRY = {
  name: "",
  email: "",
  phone: "",
  quantity: "1",
  message: "",
  honeypot: "",
}

function priceValue(price: string) {
  return Number(price.replace(/[^\d.]/g, "")) || 0
}

export default function Shop() {
  const [searchParams] = useSearchParams()
  const {
    products,
    productCategories,
    mergeCategories,
    settings: business,
  } = useSiteData()
  const [activeFilter, setActiveFilter] = useState("ALL")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)
  const categories = [
    "ALL",
    ...mergeCategories(
      productCategories,
      products.map((product) => product.category),
    ),
  ]
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedSize, setSelectedSize] = useState("")
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [inquirySent, setInquirySent] = useState(false)
  const [inquiryConfirmed, setInquiryConfirmed] = useState(false)
  const [inquiryError, setInquiryError] = useState("")
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [shareMessage, setShareMessage] = useState("")
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? "[]")
    } catch {
      return []
    }
  })
  const [inquiry, setInquiry] = useState(EMPTY_INQUIRY)
  const filtered = products
    .filter((product) => {
      const matchesCategory =
        activeFilter === "ALL" ||
        (activeFilter === "WISHLIST"
          ? wishlist.includes(product.id)
          : product.category === activeFilter)
      const term = search.trim().toLowerCase()
      return (
        matchesCategory &&
        (!term ||
          `${product.name} ${product.category} ${product.description}`
            .toLowerCase()
            .includes(term))
      )
    })
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name)
      if (sort === "category")
        return (
          a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
        )
      if (sort === "price") return priceValue(a.price) - priceValue(b.price)
      if (sort === "stock") return a.stock - b.stock
      return b.id.localeCompare(a.id)
    })
  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const visibleProducts = filtered.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE,
  )
  const relatedProducts = selectedProduct
    ? [
        ...products.filter(
          (product) =>
            product.id !== selectedProduct.id &&
            product.category === selectedProduct.category,
        ),
        ...products.filter(
          (product) =>
            product.id !== selectedProduct.id &&
            product.category !== selectedProduct.category,
        ),
      ].slice(0, 3)
    : []
  const whatsappNumber = business.phone.replace(/\D/g, "")
  const whatsappUrl = selectedProduct
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello AAUJAR, I am interested in ${selectedProduct.name}.`)}`
    : ""

  const openProduct = (product: Product) => {
    setSelectedProduct(product)
    setSelectedSize("")
    setShareMessage("")
    setInquiryError("")
    setInquiryConfirmed(false)
    setInquirySent(false)
  }

  const toggleWishlist = (productId: string) => {
    const next = wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId]
    setWishlist(next)
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next))
  }

  const shareProduct = async () => {
    if (!selectedProduct) return
    const url = `${window.location.origin}/shop?product=${selectedProduct.id}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: selectedProduct.name,
          text: `View ${selectedProduct.name} by AAUJAR`,
          url,
        })
        setShareMessage("SHARED")
      } else {
        await navigator.clipboard.writeText(url)
        setShareMessage("LINK COPIED")
      }
    } catch {
      setShareMessage("SHARE CANCELLED")
    }
  }
  const { busy: sharing, run: runShare } = useAsyncAction(shareProduct)

  useEffect(() => {
    const productId = searchParams.get("product")
    if (!productId) return
    const linkedProduct = products.find((product) => product.id === productId)
    if (linkedProduct) {
      openProduct(linkedProduct)
    }
  }, [products, searchParams])

  useEffect(() => {
    const url = new URL(window.location.href)
    const inquiryStatus = url.searchParams.get("inquiry")
    if (!inquiryStatus) return
    url.searchParams.delete("inquiry")
    window.history.replaceState({}, "", url)
    setInquiryConfirmed(inquiryStatus === "confirmed")
    setInquirySent(true)
    setInquiryOpen(true)
    if (inquiryStatus === "invalid") {
      setInquiryError("Confirmation link is invalid or expired.")
    }
  }, [])

  const submitInquiry = async (event: FormEvent) => {
    event.preventDefault()
    setInquiryError("")
    setInquiryConfirmed(false)
    if (inquiry.honeypot.trim()) {
      setInquiry((current) => ({ ...current, honeypot: "" }))
      setInquirySent(true)
      return
    }
    if (!selectedProduct) return
    if (!selectedSize) {
      setInquiryError("Select a size before sending your request.")
      return
    }
    try {
      await storeProductInquiry({
        id: String(Date.now()),
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        size: selectedSize,
        customerName: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        quantity: Number(inquiry.quantity),
        message: inquiry.message,
        date: new Date().toLocaleDateString(),
        status: "New",
      })
      setInquirySent(true)
    } catch {
      setInquiryError("Your request could not be sent. Please try again.")
    }
  }
  const { busy: sendingInquiry, run: runInquiry } =
    useAsyncAction(submitInquiry)

  const closeProduct = () => {
    if (!sendingInquiry && !sharing) setSelectedProduct(null)
  }
  const closeInquiry = () => {
    if (!sendingInquiry) setInquiryOpen(false)
  }
  const closeSizeGuide = () => setSizeGuideOpen(false)
  const productDialogRef = useModalA11y<HTMLDivElement>(
    closeProduct,
    Boolean(selectedProduct && !inquiryOpen && !sizeGuideOpen),
  )
  const inquiryDialogRef = useModalA11y<HTMLDivElement>(
    closeInquiry,
    inquiryOpen,
  )
  const sizeGuideDialogRef = useModalA11y<HTMLDivElement>(
    closeSizeGuide,
    sizeGuideOpen,
  )

  useEffect(() => {
    if (!selectedProduct && !inquiryOpen && !sizeGuideOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [selectedProduct, inquiryOpen, sizeGuideOpen])

  return (
    <div>
      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          height: "80vh",
          minHeight: 600,
          background: "var(--charcoal)",
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <img
            src={
              U +
              "1573879500655-98f2012dd1db?w=1920&h=1080&fit=crop&auto=format"
            }
            alt="Aaujar Collection"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.45,
            }}
            className="animate-hero-zoom"
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 60%)",
            }}
          />
        </div>
        <div
          className="animate-fade-up delay-200"
          style={{
            position: "relative",
            zIndex: 1,
            padding: "0 48px 72px",
            maxWidth: 1440,
            width: "100%",
          }}
        >
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 16 }}
          >
            THE AAUJAR COLLECTION
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              lineHeight: 0.9,
              letterSpacing: "-0.02em",
            }}
          >
            <span
              style={{ display: "block", fontSize: "clamp(4rem,11vw,10rem)" }}
            >
              WEAR
            </span>
            <span
              style={{
                display: "block",
                fontSize: "clamp(4rem,11vw,10rem)",
                color: "var(--champagne)",
                fontStyle: "italic",
              }}
            >
              THE
            </span>
            <span
              style={{ display: "block", fontSize: "clamp(4rem,11vw,10rem)" }}
            >
              CRAFT.
            </span>
          </h1>
          <p
            style={{
              color: "var(--champagne)",
              fontSize: "1rem",
              opacity: 0.6,
              marginTop: 20,
              maxWidth: 480,
              lineHeight: 1.6,
            }}
          >
            Every piece is designed and handfinished at the Aaujar studio in
            Pokhara, Nepal — made with intention, worn with identity.
          </p>
        </div>
      </section>

      {/* ── FILTER + GRID ── */}
      <section
        style={{ background: "var(--ivory)", padding: "64px 40px 100px" }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          {/* Filters */}
          <div className="shop-discovery">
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
                placeholder="Search the collection..."
                aria-label="Search products"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setPage(1)
                  }}
                  title="Clear product search"
                  aria-label="Clear product search"
                >
                  ×
                </button>
              )}
            </div>
            <label className="shop-sort">
              <span>SORT BY</span>
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value)
                  setPage(1)
                }}
                aria-label="Sort shop products"
              >
                <option value="newest">Newest</option>
                <option value="name">Name</option>
                <option value="category">Category</option>
                <option value="price">Price: low to high</option>
                <option value="stock">Stock: low to high</option>
              </select>
            </label>
            <button
              type="button"
              className={
                activeFilter === "WISHLIST"
                  ? "shop-wishlist-filter active"
                  : "shop-wishlist-filter"
              }
              title="Show saved pieces"
              onClick={() => {
                setActiveFilter(
                  activeFilter === "WISHLIST" ? "ALL" : "WISHLIST",
                )
                setPage(1)
              }}
            >
              SAVED PIECES · {wishlist.length}
            </button>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 48,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  title={`Filter by ${c}`}
                  onClick={() => {
                    setActiveFilter(c)
                    setPage(1)
                  }}
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "10px",
                    fontWeight: 500,
                    letterSpacing: "0.18em",
                    padding: "9px 16px",
                    cursor: "pointer",
                    background:
                      activeFilter === c ? "var(--charcoal)" : "transparent",
                    color:
                      activeFilter === c
                        ? "var(--ivory)"
                        : "var(--muted-brown)",
                    border: `1px solid ${
                      activeFilter === c
                        ? "var(--charcoal)"
                        : "rgba(139,107,74,0.25)"
                    }`,
                    transition: "all 0.25s ease",
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            <p
              className="section-label"
              style={{ color: "var(--muted-brown)", opacity: 0.6 }}
            >
              {filtered.length} PIECES
            </p>
          </div>

          {/* Product grid */}
          <div className="shop-product-grid">
            {visibleProducts.map((p, i) => (
              <div
                key={p.id}
                style={{
                  cursor: "pointer",
                  opacity: 0,
                  animation: `fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) ${i * 0.07}s both`,
                }}
              >
                {/* Image */}
                <div
                  className="img-zoom"
                  role="button"
                  tabIndex={0}
                  title={`View ${p.name}`}
                  aria-label={`View ${p.name}`}
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    background: "var(--champagne)",
                    marginBottom: 16,
                    aspectRatio: "3/4",
                    cursor: "pointer",
                  }}
                  onClick={() => openProduct(p)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      openProduct(p)
                    }
                  }}
                >
                  <SmartImage
                    src={p.image}
                    alt={p.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  {/* Tag */}
                  {p.tag && (
                    <span
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        background:
                          p.tag === "LIMITED"
                            ? "var(--burgundy)"
                            : "var(--charcoal)",
                        color: "var(--ivory)",
                        fontSize: "9px",
                        letterSpacing: "0.15em",
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 600,
                        padding: "5px 10px",
                      }}
                    >
                      {p.tag}
                    </span>
                  )}
                  <button
                    type="button"
                    className={
                      wishlist.includes(p.id)
                        ? "shop-wishlist-button saved"
                        : "shop-wishlist-button"
                    }
                    title={
                      wishlist.includes(p.id)
                        ? `Remove ${p.name} from saved pieces`
                        : `Save ${p.name}`
                    }
                    onClick={(event) => {
                      event.stopPropagation()
                      toggleWishlist(p.id)
                    }}
                    aria-label={
                      wishlist.includes(p.id)
                        ? `Remove ${p.name} from saved pieces`
                        : `Save ${p.name}`
                    }
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill={wishlist.includes(p.id) ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>
                  </button>
                  {/* Quick view overlay */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(17,16,16,0)",
                      transition: "background 0.4s ease",
                      display: "flex",
                      alignItems: "flex-end",
                      padding: 16,
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLElement).style.background =
                        "rgba(17,16,16,0.45)")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLElement).style.background =
                        "rgba(17,16,16,0)")
                    }
                  >
                    <span
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: "10px",
                        letterSpacing: "0.18em",
                        color: "var(--ivory)",
                        borderBottom: "1px solid var(--ivory)",
                        paddingBottom: 2,
                        opacity: 0,
                        transition: "opacity 0.3s ease",
                      }}
                      onMouseEnter={(e) =>
                        ((e.currentTarget as HTMLElement).style.opacity = "1")
                      }
                      onMouseLeave={(e) =>
                        ((e.currentTarget as HTMLElement).style.opacity = "0")
                      }
                    >
                      QUICK VIEW
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div>
                  <p
                    className="section-label"
                    style={{
                      color: "var(--muted-brown)",
                      marginBottom: 6,
                      opacity: 0.7,
                    }}
                  >
                    {p.category}
                  </p>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--charcoal)",
                      fontSize: "1.05rem",
                      marginBottom: 6,
                      lineHeight: 1.2,
                    }}
                  >
                    {p.name}
                  </h3>
                  <div className="shop-product-meta">
                    <p>{p.price}</p>
                    <span
                      className={p.stock > 0 ? "available" : "made-to-order"}
                    >
                      {p.stock > 0 ? "IN STOCK" : "MADE TO ORDER"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <EmptyState
                label={search ? "NO SEARCH RESULTS" : "EMPTY COLLECTION"}
                title={
                  search
                    ? `No pieces found for “${search}”.`
                    : "No products in this category yet."
                }
                message={
                  search
                    ? "Try another name, category, or keyword."
                    : "Our team is preparing new work for this collection. Explore all pieces in the meantime."
                }
                actionLabel="VIEW ALL PRODUCTS"
                onAction={() => {
                  setSearch("")
                  setActiveFilter("ALL")
                  setPage(1)
                }}
              />
            )}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* ── STUDIO BANNER ── */}
      <section
        style={{
          background: "var(--charcoal)",
          padding: "80px 40px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 60,
          alignItems: "center",
        }}
      >
        <div>
          <p
            className="section-label"
            style={{ color: "var(--muted-brown)", marginBottom: 16 }}
          >
            MADE TO ORDER
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "var(--ivory)",
              fontSize: "clamp(2rem,4vw,3.5rem)",
              lineHeight: 1.1,
              marginBottom: 20,
            }}
          >
            SOMETHING MORE PERSONAL?
          </h2>
          <p
            style={{
              color: "var(--champagne)",
              fontSize: "1rem",
              lineHeight: 1.75,
              opacity: 0.7,
              marginBottom: 32,
              maxWidth: 480,
            }}
          >
            Every piece in our collection can be made to your exact
            measurements. We also accept custom commissions — bring your idea to
            the studio and we will make it real.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a
              href="/contact"
              className="btn-primary"
              style={{
                background: "var(--ivory)",
                color: "var(--charcoal)",
                display: "inline-block",
              }}
            >
              REQUEST CUSTOM ORDER ↗
            </a>
          </div>
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
        >
          {[I.sewing, I.pinning, I.fabric1, I.lace].map((src, i) => (
            <div
              key={i}
              className="img-zoom"
              style={{
                overflow: "hidden",
                background: "var(--deep-brown)",
                height: 220,
              }}
            >
              <img
                src={src}
                alt="Studio craft"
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
      </section>

      {/* ── PRODUCT DETAIL MODAL ── */}
      {selectedProduct && (
        <div
          onClick={closeProduct}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(17,16,16,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "flex-end",
          }}
          className="animate-fade-in"
        >
          <div
            ref={productDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-detail-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(640px, 100vw)",
              height: "100vh",
              background: "var(--warm-white)",
              overflowY: "auto",
              animation: "slideInRight 0.5s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            {/* Image */}
            <div
              className="img-zoom"
              style={{
                overflow: "hidden",
                background: "var(--champagne)",
                height: 420,
              }}
            >
              <SmartImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            {/* Content */}
            <div style={{ padding: "36px 40px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 24,
                }}
              >
                <div>
                  <p
                    className="section-label"
                    style={{ color: "var(--muted-brown)", marginBottom: 6 }}
                  >
                    {selectedProduct.category}
                  </p>
                  <h2
                    id="product-detail-title"
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      color: "var(--charcoal)",
                      fontSize: "1.8rem",
                      lineHeight: 1.1,
                    }}
                  >
                    {selectedProduct.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeProduct}
                  title="Close product details"
                  aria-label="Close product details"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--muted-brown)",
                    fontSize: "1.2rem",
                    padding: 4,
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              </div>

              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "var(--charcoal)",
                  fontSize: "1.4rem",
                  fontWeight: 600,
                  marginBottom: 20,
                }}
              >
                {selectedProduct.price}
              </p>
              <p
                className="section-label"
                style={{
                  color:
                    selectedProduct.stock > 0
                      ? "var(--deep-brown)"
                      : "var(--burgundy)",
                  marginBottom: 20,
                }}
              >
                {selectedProduct.stock > 0
                  ? `${selectedProduct.stock} UNITS AVAILABLE`
                  : "CURRENTLY MADE TO ORDER"}
              </p>
              <div
                style={{
                  width: 32,
                  height: 1,
                  background: "var(--muted-brown)",
                  marginBottom: 20,
                }}
              />
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: "0.97rem",
                  lineHeight: 1.75,
                  marginBottom: 28,
                }}
              >
                {selectedProduct.description}
              </p>

              <div className="shop-product-tools">
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  title="Open size guide"
                >
                  SIZE GUIDE
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(selectedProduct.id)}
                  title={
                    wishlist.includes(selectedProduct.id)
                      ? "Remove from saved pieces"
                      : "Save piece"
                  }
                >
                  {wishlist.includes(selectedProduct.id)
                    ? "SAVED ✓"
                    : "SAVE PIECE"}
                </button>
                <button
                  type="button"
                  onClick={runShare}
                  disabled={sharing}
                  title="Share this product"
                  aria-busy={sharing}
                >
                  {sharing ? "SHARING…" : shareMessage || "SHARE"}
                </button>
              </div>
              {sharing && <InlineStatus message="SHARING…" status="busy" />}
              {shareMessage && !sharing && (
                <InlineStatus message={shareMessage} status="success" />
              )}

              {/* CTA */}
              <button
                type="button"
                title="Add this product to your inquiry"
                onClick={() => {
                  setInquiryOpen(true)
                  setInquirySent(false)
                  setInquiryError("")
                }}
                style={{
                  width: "100%",
                  padding: "16px 32px",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  letterSpacing: "0.18em",
                  background: "var(--charcoal)",
                  color: "var(--ivory)",
                  border: "none",
                  cursor: "pointer",
                  transition: "background 0.3s ease",
                  marginBottom: 12,
                }}
              >
                ADD TO INQUIRY ↗
              </button>
              <p
                style={{
                  color: "var(--muted-brown)",
                  fontSize: "0.78rem",
                  textAlign: "center",
                  letterSpacing: "0.1em",
                  lineHeight: 1.6,
                }}
              >
                We will confirm availability and measurements via WhatsApp or
                email within 24 hours.
              </p>
              <a
                className="shop-whatsapp-link"
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                title="Ask about this product on WhatsApp"
              >
                ASK ON WHATSAPP →
              </a>

              {/* Care */}
              <div
                style={{
                  marginTop: 32,
                  borderTop: "1px solid rgba(139,107,74,0.15)",
                  paddingTop: 24,
                }}
              >
                <p
                  className="section-label"
                  style={{ color: "var(--muted-brown)", marginBottom: 12 }}
                >
                  CARE & CRAFT
                </p>
                <p
                  style={{
                    color: "var(--muted-brown)",
                    fontSize: "0.9rem",
                    lineHeight: 1.7,
                  }}
                >
                  Handfinished at the Aaujar studio, Pokhara. Dry clean or
                  gentle hand wash. Each piece is crafted individually — minor
                  variations are part of the handmade quality.
                </p>
              </div>
              {relatedProducts.length > 0 && (
                <div className="shop-related">
                  <p className="section-label">YOU MAY ALSO LIKE</p>
                  <div>
                    {relatedProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        title={`View ${product.name}`}
                        onClick={() => openProduct(product)}
                      >
                        <SmartImage src={product.image} alt="" />
                        <span>{product.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {inquiryOpen && (selectedProduct || inquirySent) && (
        <div className="shop-inquiry-backdrop" onMouseDown={closeInquiry}>
          <div
            ref={inquiryDialogRef}
            tabIndex={-1}
            className="shop-inquiry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-inquiry-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {inquirySent ? (
              <div className="shop-inquiry-success">
                <p className="section-label">
                  {inquiryConfirmed
                    ? "QUOTE REQUEST CONFIRMED"
                    : inquiryError
                      ? "CONFIRMATION FAILED"
                      : "CHECK YOUR INBOX"}
                </p>
                <h2 id="shop-inquiry-title">
                  {inquiryConfirmed
                    ? "Thank you."
                    : inquiryError
                      ? "Link invalid or expired."
                      : "Confirm your request."}
                </h2>
                <p>
                  {inquiryConfirmed
                    ? "Your quote request has been recorded. The AAUJAR team will contact you by email or phone to confirm availability, measurements and pricing."
                    : inquiryError
                      ? "The confirmation link is invalid or has expired. Please submit your request again."
                      : `We sent a confirmation link to ${inquiry.email}. Your request will be saved only after you confirm.`}
                </p>
                <button
                  type="button"
                  title="Continue shopping"
                  onClick={() => {
                    setInquiryOpen(false)
                    setSelectedProduct(null)
                    setInquiry(EMPTY_INQUIRY)
                    setInquiryConfirmed(false)
                    setInquiryError("")
                  }}
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : selectedProduct ? (
              <>
                <div className="shop-inquiry-heading">
                  <div>
                    <p className="section-label">PRODUCT INQUIRY</p>
                    <h2 id="shop-inquiry-title">{selectedProduct.name}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={closeInquiry}
                    disabled={sendingInquiry}
                    title="Close inquiry form"
                    aria-label="Close inquiry form"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <line x1="3" y1="3" x2="17" y2="17" />
                      <line x1="17" y1="3" x2="3" y2="17" />
                    </svg>
                  </button>
                </div>
                <form
                  onSubmit={runInquiry}
                  onChange={() => setInquiryError("")}
                  aria-busy={sendingInquiry}
                  className="shop-inquiry-form"
                >
                  <HoneypotField
                    value={inquiry.honeypot}
                    onChange={(honeypot) =>
                      setInquiry((current) => ({ ...current, honeypot }))
                    }
                  />
                  <label>
                    <span>FULL NAME</span>
                    <input
                      required
                      value={inquiry.name}
                      onChange={(event) =>
                        setInquiry({ ...inquiry, name: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>EMAIL</span>
                    <input
                      required
                      type="email"
                      value={inquiry.email}
                      onChange={(event) =>
                        setInquiry({ ...inquiry, email: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>PHONE</span>
                    <input
                      required
                      type="tel"
                      value={inquiry.phone}
                      onChange={(event) =>
                        setInquiry({ ...inquiry, phone: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>SIZE</span>
                    <select
                      required
                      value={selectedSize}
                      disabled={sendingInquiry}
                      aria-invalid={Boolean(inquiryError.includes("size"))}
                      aria-describedby={
                        inquiryError.includes("size")
                          ? "shop-inquiry-size-error"
                          : undefined
                      }
                      onChange={(event) => setSelectedSize(event.target.value)}
                    >
                      <option value="">Select size</option>
                      {selectedProduct.sizes.map((size) => (
                        <option key={size}>{size}</option>
                      ))}
                    </select>
                    <FieldError
                      id="shop-inquiry-size-error"
                      message={
                        inquiryError.includes("size") ? inquiryError : undefined
                      }
                    />
                  </label>
                  <label>
                    <span>QUANTITY</span>
                    <input
                      required
                      type="number"
                      min="1"
                      max={
                        selectedProduct.stock > 0 ? selectedProduct.stock : 10
                      }
                      value={inquiry.quantity}
                      onChange={(event) =>
                        setInquiry({ ...inquiry, quantity: event.target.value })
                      }
                    />
                  </label>
                  <label className="full">
                    <span>MESSAGE / MEASUREMENT NOTES (OPTIONAL)</span>
                    <textarea
                      rows={3}
                      value={inquiry.message}
                      onChange={(event) =>
                        setInquiry({ ...inquiry, message: event.target.value })
                      }
                    />
                  </label>
                  {sendingInquiry && (
                    <InlineStatus message="SENDING…" status="busy" />
                  )}
                  {inquiryError && !inquiryError.includes("size") && (
                    <InlineStatus message={inquiryError} status="error" />
                  )}
                  <button type="submit" disabled={sendingInquiry}>
                    {sendingInquiry ? "SENDING…" : "SEND QUOTE REQUEST"}
                  </button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      )}
      {sizeGuideOpen && (
        <div className="shop-size-backdrop" onMouseDown={closeSizeGuide}>
          <div
            ref={sizeGuideDialogRef}
            tabIndex={-1}
            className="shop-size-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-size-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="shop-size-close"
              onClick={closeSizeGuide}
              title="Close size guide"
              aria-label="Close size guide"
            >
              ×
            </button>
            <p className="section-label">AAUJAR FIT GUIDE</p>
            <h2 id="shop-size-title">Find your size.</h2>
            <p>
              Measurements are body measurements in inches. For made-to-order
              pieces, our team will confirm your exact fit.
            </p>
            <div className="shop-size-table">
              <div>
                <strong>SIZE</strong>
                <strong>BUST</strong>
                <strong>WAIST</strong>
                <strong>HIP</strong>
              </div>
              {[
                ["XS", "32", "25", "35"],
                ["S", "34", "27", "37"],
                ["M", "36", "29", "39"],
                ["L", "38", "31", "41"],
                ["XL", "40", "33", "43"],
              ].map((row) => (
                <div key={row[0]}>
                  {row.map((value) => (
                    <span key={value}>{value}</span>
                  ))}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="shop-size-action"
              onClick={closeSizeGuide}
            >
              GOT IT
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
