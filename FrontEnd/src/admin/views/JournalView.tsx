import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function JournalView() {
  const { articles } = useSiteData()
  const {
    openNewArticle,
    openEditArticle,
    setPendingDeletion,
    deleteArticle,
    toggleArticleFeatured,
    busyAction,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">STUDIO JOURNAL</p>
            <h2>Journal articles</h2>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={openNewArticle}
          >
            ADD ARTICLE +
          </button>
        </div>
        <div className="admin-student-groups">
          {articles.map((article) => (
            <article key={article.slug}>
              <div className="admin-student-cover">
                <SmartImage src={article.image} alt={article.title} />
                <span className={article.featured ? "admin-badge active" : "admin-badge"}>
                  {article.featured ? "FEATURED" : `ORDER ${article.order}`}
                </span>
              </div>
              <p className="section-label">
                {article.category} · {article.date}
              </p>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <div className="admin-gallery-actions">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={article.featured ? `Unfeature ${article.title}` : `Feature ${article.title}`}
                  onClick={() => toggleArticleFeatured(article.slug)}
                >
                  {article.featured ? "UNFEATURE" : "SET FEATURED"}
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Edit ${article.title}`}
                  onClick={() => openEditArticle(article)}
                >
                  EDIT ARTICLE
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${article.title}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${article.title}?`,
                      message:
                        "This article and all of its sections will be permanently removed from the journal.",
                      onConfirm: () => deleteArticle(article.slug),
                    })
                  }
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
        {articles.length === 0 && (
          <EmptyState
            label="NO ARTICLES YET"
            title="Write your first journal article."
            message="Articles appear on the public journal once you save them."
            actionLabel="ADD ARTICLE +"
            onAction={openNewArticle}
          />
        )}
      </section>
    </div>
  )
}
