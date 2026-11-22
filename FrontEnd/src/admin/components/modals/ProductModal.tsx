import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

export default function ProductModal() {
  const { productCategories } = useSiteData()
  const {
    productDraft,
    setProductDraft,
    handleImageUpload,
    saveProduct,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setProductDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(productDraft))
  const saving = busyAction === "saveProduct"
  const uploading = busyAction === "upload:product"
  const busy = saving || uploading

  if (!productDraft) return null

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-product-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">PRODUCT DETAILS</p>
            <h2 id="admin-product-modal-title">
              {productDraft.id ? "Edit product" : "Add new product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close product form"
            aria-label="Close product form"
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
        <form onSubmit={saveProduct}>
          <div className="admin-product-form">
            <label className="full">
              <span>PRODUCT NAME</span>
              <input
                required
                value={productDraft.name}
                aria-invalid={Boolean(formErrors.name)}
                aria-describedby={formErrors.name ? "product-name-error" : undefined}
                onChange={(event) => {
                  clearFormError("name")
                  setProductDraft({
                    ...productDraft,
                    name: event.target.value,
                  })
                }}
              />
              <FieldError id="product-name-error" message={formErrors.name} />
            </label>
            <label>
              <span>CATEGORY</span>
              <select
                required
                value={productDraft.category}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    category: event.target.value,
                  })
                }
              >
                {productCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              <span>PRICE</span>
              <input
                required
                placeholder="NPR 12,000"
                value={productDraft.price}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    price: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>LABEL</span>
              <select
                value={productDraft.tag}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    tag: event.target.value,
                  })
                }
              >
                <option value="">None</option>
                <option>NEW</option>
                <option>BESTSELLER</option>
                <option>LIMITED</option>
              </select>
            </label>
            <label>
              <span>AVAILABLE SIZES</span>
              <input
                required
                placeholder="XS, S, M, L"
                value={productDraft.sizes}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    sizes: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>AVAILABLE QUANTITY</span>
              <input
                required
                min="0"
                type="number"
                value={productDraft.stock}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    stock: event.target.value,
                  })
                }
              />
            </label>
            <label className="full admin-file-field">
              <span>PRODUCT IMAGE</span>
              <input
                required={!productDraft.image}
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading image" : "Choose product image"}
                onChange={(event) => handleImageUpload(event, "product")}
              />
              {productDraft.image && (
                <SmartImage
                  src={productDraft.image}
                  alt="Product preview"
                />
              )}
            </label>
            <label className="full">
              <span>DESCRIPTION</span>
              <textarea
                required
                rows={4}
                value={productDraft.description}
                onChange={(event) =>
                  setProductDraft({
                    ...productDraft,
                    description: event.target.value,
                  })
                }
              />
            </label>
          </div>
          <FieldError
            id="product-form-error"
            message={formErrors.productForm}
          />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving
                ? "SAVING…"
                : productDraft.id
                  ? "SAVE CHANGES"
                  : "ADD PRODUCT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
