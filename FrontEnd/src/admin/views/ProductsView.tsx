import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import FieldError from "@/shared/components/FieldError"
import Pagination from "@/shared/components/Pagination"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function ProductsView() {
  const { productCategories } = useSiteData()
  const {
    newProductCategory,
    setNewProductCategory,
    addProductCategory,
    setPendingDeletion,
    deleteProductCategory,
    openNewProduct,
    productSearch,
    setProductSearch,
    setProductPage,
    productCategoryFilter,
    setProductCategoryFilter,
    productSort,
    setProductSort,
    filteredProducts,
    productPages,
    currentProductPage,
    visibleAdminProducts,
    openEditProduct,
    deleteProduct,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-panel admin-category-panel">
        <div>
          <p className="section-label">PRODUCT ORGANISATION</p>
          <h2>Product categories</h2>
          <p>
            Create a category here, then select it when adding or editing a
            product.
          </p>
        </div>
        <form onSubmit={addProductCategory}>
          <input
            aria-label="New product category name"
            required
            placeholder="Category name"
            value={newProductCategory}
            aria-invalid={Boolean(formErrors.productCategory)}
            aria-describedby={
              formErrors.productCategory ? "product-category-error" : undefined
            }
            onChange={(event) => {
              clearFormError("productCategory")
              setNewProductCategory(event.target.value)
            }}
          />
          <button
            type="submit"
            disabled={busyAction === "addProductCategory"}
          >
            {busyAction === "addProductCategory"
              ? "ADDING…"
              : "ADD CATEGORY +"}
          </button>
        </form>
        <FieldError
          id="product-category-error"
          message={formErrors.productCategory}
        />
        <div className="admin-category-list">
          {productCategories.map((category) => (
            <span key={category}>
              {category}
              <button
                type="button"
                disabled={Boolean(busyAction)}
                title={`Delete product category ${category}`}
                onClick={() =>
                  setPendingDeletion({
                    title: `Delete “${category}”?`,
                    message:
                      "This category can only be deleted when no products are assigned to it.",
                    onConfirm: () => deleteProductCategory(category),
                  })
                }
                aria-label={`Delete product category ${category}`}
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
            <p className="section-label">SHOP CATALOGUE</p>
            <h2>All products</h2>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={openNewProduct}
          >
            ADD PRODUCT +
          </button>
        </div>
        <div className="admin-list-tools">
          <div className="collection-search">
            <input
              value={productSearch}
              onChange={(event) => {
                setProductSearch(event.target.value)
                setProductPage(1)
              }}
              placeholder="Search products or SKU..."
              aria-label="Search admin products"
            />
            {productSearch && (
              <button
                type="button"
                onClick={() => setProductSearch("")}
                title="Clear product search"
                aria-label="Clear product search"
              >
                ×
              </button>
            )}
          </div>
          <select
            value={productCategoryFilter}
            onChange={(event) => {
              setProductCategoryFilter(event.target.value)
              setProductPage(1)
            }}
            aria-label="Filter products by category"
          >
            <option value="ALL">All categories</option>
            {productCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <select
            value={productSort}
            onChange={(event) => {
              setProductSort(event.target.value)
              setProductPage(1)
            }}
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="name">Name</option>
            <option value="category">Category</option>
            <option value="price">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="stock">Stock: low to high</option>
            <option value="stock-desc">Stock: high to low</option>
          </select>
          <span>{filteredProducts.length} RESULTS</span>
        </div>
        <div className="admin-product-table">
          <div className="admin-product-head">
            <span>Product</span>
            <span>Category</span>
            <span>Price</span>
            <span>Stock</span>
            <span>Action</span>
          </div>
          {visibleAdminProducts.map((product) => (
            <article key={product.id} className="admin-product-row">
              <div className="admin-product-name">
                <SmartImage src={product.image} alt="" />
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.sku}</p>
                </div>
              </div>
              <span>{product.category}</span>
              <strong>{product.price}</strong>
              <span
                className={
                  product.stock < 3 ? "admin-stock low" : "admin-stock"
                }
              >
                {product.stock} units
              </span>
              <div className="admin-product-actions">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Edit ${product.name}`}
                  onClick={() => openEditProduct(product)}
                >
                  EDIT
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${product.name}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${product.name}?`,
                      message:
                        "This product will be permanently removed. Any gallery links to it will also be cleared.",
                      onConfirm: () => deleteProduct(product.id),
                    })
                  }
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
        {filteredProducts.length === 0 && (
          <EmptyState
            label="NO PRODUCTS FOUND"
            title="Nothing matches these filters."
            message="Try another search term or choose a different category."
            actionLabel="CLEAR FILTERS"
            onAction={() => {
              setProductSearch("")
              setProductCategoryFilter("ALL")
              setProductPage(1)
            }}
          />
        )}
        <Pagination
          currentPage={currentProductPage}
          totalPages={productPages}
          onPageChange={setProductPage}
        />
      </section>
    </div>
  )
}
