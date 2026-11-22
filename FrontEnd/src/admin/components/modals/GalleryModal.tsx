import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

export default function GalleryModal() {
  const { galleryCategories, products } = useSiteData()
  const {
    galleryDraft,
    setGalleryDraft,
    handleImageUpload,
    saveGalleryItem,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setGalleryDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(galleryDraft))
  const saving = busyAction === "saveGalleryItem"
  const uploading = busyAction === "upload:gallery"
  const busy = saving || uploading

  if (!galleryDraft) return null

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-gallery-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-gallery-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">GALLERY DETAILS</p>
            <h2 id="admin-gallery-modal-title">
              {galleryDraft.id ? "Edit image" : "Add new image"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close gallery form"
            aria-label="Close gallery form"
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
        <form onSubmit={saveGalleryItem}>
          <div className="admin-product-form">
            <label className="full">
              <span>IMAGE NAME</span>
              <input
                required
                value={galleryDraft.title}
                aria-invalid={Boolean(formErrors.title)}
                aria-describedby={formErrors.title ? "gallery-name-error" : undefined}
                onChange={(event) => {
                  clearFormError("title")
                  setGalleryDraft({
                    ...galleryDraft,
                    title: event.target.value,
                  })
                }}
              />
              <FieldError id="gallery-name-error" message={formErrors.title} />
            </label>
            <label>
              <span>CATEGORY</span>
              <select
                required
                value={galleryDraft.cat}
                onChange={(event) =>
                  setGalleryDraft({
                    ...galleryDraft,
                    cat: event.target.value,
                  })
                }
              >
                {galleryCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              <span>DISPLAY FORMAT</span>
              <select
                value={galleryDraft.orientation}
                onChange={(event) =>
                  setGalleryDraft({
                    ...galleryDraft,
                    orientation: event.target.value as "portrait" | "landscape",
                  })
                }
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label className="full">
              <span>LINK TO PRODUCT (OPTIONAL)</span>
              <select
                value={galleryDraft.productId}
                onChange={(event) =>
                  setGalleryDraft({
                    ...galleryDraft,
                    productId: event.target.value,
                  })
                }
              >
                <option value="">No linked product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="full admin-file-field">
              <span>GALLERY IMAGE</span>
              <input
                required={!galleryDraft.src}
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading image" : "Choose gallery image"}
                onChange={(event) => handleImageUpload(event, "gallery")}
              />
              {galleryDraft.src && (
                <SmartImage src={galleryDraft.src} alt="Gallery preview" />
              )}
            </label>
          </div>
          <FieldError
            id="gallery-form-error"
            message={formErrors.galleryForm}
          />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving
                ? "SAVING…"
                : galleryDraft.id
                  ? "SAVE CHANGES"
                  : "ADD TO GALLERY"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
