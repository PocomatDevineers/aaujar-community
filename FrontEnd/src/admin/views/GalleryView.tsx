import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import FieldError from "@/shared/components/FieldError"
import Pagination from "@/shared/components/Pagination"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function GalleryView() {
  const { galleryCategories } = useSiteData()
  const {
    newGalleryCategory,
    setNewGalleryCategory,
    addGalleryCategory,
    setPendingDeletion,
    deleteGalleryCategory,
    setGalleryDraft,
    gallerySearch,
    setGallerySearch,
    setGalleryPage,
    galleryCategoryFilter,
    setGalleryCategoryFilter,
    gallerySort,
    setGallerySort,
    filteredGalleryItems,
    galleryPages,
    currentGalleryPage,
    visibleAdminGallery,
    deleteGalleryItem,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-panel admin-category-panel">
        <div>
          <p className="section-label">GALLERY ORGANISATION</p>
          <h2>Gallery categories</h2>
          <p>
            Create a category here, then select it when adding or editing an
            image.
          </p>
        </div>
        <form onSubmit={addGalleryCategory}>
          <input
            aria-label="New gallery category name"
            required
            placeholder="Category name"
            value={newGalleryCategory}
            aria-invalid={Boolean(formErrors.galleryCategory)}
            aria-describedby={
              formErrors.galleryCategory ? "gallery-category-error" : undefined
            }
            onChange={(event) => {
              clearFormError("galleryCategory")
              setNewGalleryCategory(event.target.value)
            }}
          />
          <button
            type="submit"
            disabled={busyAction === "addGalleryCategory"}
          >
            {busyAction === "addGalleryCategory"
              ? "ADDING…"
              : "ADD CATEGORY +"}
          </button>
        </form>
        <FieldError
          id="gallery-category-error"
          message={formErrors.galleryCategory}
        />
        <div className="admin-category-list">
          {galleryCategories.map((category) => (
            <span key={category}>
              {category}
              <button
                type="button"
                disabled={Boolean(busyAction)}
                title={`Delete gallery category ${category}`}
                onClick={() =>
                  setPendingDeletion({
                    title: `Delete “${category}”?`,
                    message:
                      "This category can only be deleted when no gallery images are assigned to it.",
                    onConfirm: () => deleteGalleryCategory(category),
                  })
                }
                aria-label={`Delete gallery category ${category}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">VISUAL ARCHIVE</p>
            <h2>Gallery images</h2>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() =>
              setGalleryDraft({
                title: "",
                cat: galleryCategories[0] ?? "",
                src: "",
                orientation: "portrait",
                productId: "",
              })
            }
          >
            ADD IMAGE +
          </button>
        </div>
        <div className="admin-list-tools">
          <div className="collection-search">
            <input
              value={gallerySearch}
              onChange={(event) => {
                setGallerySearch(event.target.value)
                setGalleryPage(1)
              }}
              placeholder="Search gallery images..."
              aria-label="Search admin gallery"
            />
            {gallerySearch && (
              <button
                type="button"
                onClick={() => setGallerySearch("")}
                title="Clear gallery search"
                aria-label="Clear gallery search"
              >
                ×
              </button>
            )}
          </div>
          <select
            value={galleryCategoryFilter}
            onChange={(event) => {
              setGalleryCategoryFilter(event.target.value)
              setGalleryPage(1)
            }}
            aria-label="Filter gallery by category"
          >
            <option value="ALL">All categories</option>
            {galleryCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <select
            value={gallerySort}
            onChange={(event) => {
              setGallerySort(event.target.value)
              setGalleryPage(1)
            }}
            aria-label="Sort gallery images"
          >
            <option value="newest">Newest</option>
            <option value="title">Title</option>
            <option value="category">Category</option>
          </select>
          <span>{filteredGalleryItems.length} RESULTS</span>
        </div>
        <div className="admin-gallery-grid">
          {visibleAdminGallery.map((item) => (
            <article key={item.id}>
              <div>
                <SmartImage src={item.src} alt={item.title} />
              </div>
              <p className="section-label">{item.cat}</p>
              <h3>{item.title}</h3>
              <div className="admin-gallery-actions">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Edit ${item.title}`}
                  onClick={() =>
                    setGalleryDraft({
                      id: item.id,
                      title: item.title,
                      cat: item.cat,
                      src: item.src,
                      orientation: item.h === 2 ? "portrait" : "landscape",
                      productId: item.productId ? String(item.productId) : "",
                    })
                  }
                >
                  EDIT
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${item.title}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${item.title}?`,
                      message:
                        "This gallery image will be permanently removed from the public gallery.",
                      onConfirm: () => deleteGalleryItem(item.id),
                    })
                  }
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
        {filteredGalleryItems.length === 0 && (
          <EmptyState
            label="NO IMAGES FOUND"
            title="Nothing matches these filters."
            message="Try another search term or choose a different gallery category."
            actionLabel="CLEAR FILTERS"
            onAction={() => {
              setGallerySearch("")
              setGalleryCategoryFilter("ALL")
              setGalleryPage(1)
            }}
          />
        )}
        <Pagination
          currentPage={currentGalleryPage}
          totalPages={galleryPages}
          onPageChange={setGalleryPage}
        />
      </section>
    </div>
  )
}
