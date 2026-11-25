type PaginationProps = {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        title="Previous page"
        aria-label="Previous page"
      >
        ← PREVIOUS
      </button>
      <div>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (page) => (
            <button
              key={page}
              type="button"
              className={page === currentPage ? "active" : ""}
              onClick={() => onPageChange(page)}
              title={`Go to page ${page}`}
              aria-label={`Page ${String(page).padStart(2, "0")}`}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {String(page).padStart(2, "0")}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        title="Next page"
        aria-label="Next page"
      >
        NEXT →
      </button>
    </nav>
  )
}
