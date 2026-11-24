import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"
import type { Article } from "@/shared/context/SiteDataContext"

export default function JournalModal() {
  const { articles } = useSiteData()
  const {
    articleDraft,
    setArticleDraft,
    handleArticleImage,
    saveArticle,
    addArticleSection,
    updateArticleSection,
    removeArticleSection,
    setPendingDeletion,
    busyAction,
    formErrors,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setArticleDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(articleDraft))
  const saving = busyAction === "saveArticle"
  const uploading = busyAction === "upload:article"
  const busy = saving || uploading

  if (!articleDraft) return null

  const update = (patch: Partial<Article>) =>
    setArticleDraft({ ...articleDraft, ...patch })
  const existing = articles.some((item) => item.slug === articleDraft.slug)

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-journal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-journal-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">JOURNAL</p>
            <h2 id="admin-journal-modal-title">
              {existing ? "Edit article" : "Add new article"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close article form"
            aria-label="Close article form"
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
        <form onSubmit={saveArticle}>
          <div className="admin-product-form">
            <label>
              <span>SLUG</span>
              <input
                required
                value={articleDraft.slug}
                onChange={(event) =>
                  update({ slug: event.target.value.trim().toLowerCase() })
                }
              />
            </label>
            <label>
              <span>CATEGORY</span>
              <input
                value={articleDraft.category}
                onChange={(event) =>
                  update({ category: event.target.value.toUpperCase() })
                }
              />
            </label>
            <label className="full">
              <span>TITLE</span>
              <input
                required
                value={articleDraft.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <label>
              <span>DATE</span>
              <input
                value={articleDraft.date}
                onChange={(event) => update({ date: event.target.value })}
                placeholder="September 2026"
              />
            </label>
            <label>
              <span>READ TIME</span>
              <input
                value={articleDraft.readTime}
                onChange={(event) => update({ readTime: event.target.value })}
                placeholder="8 min read"
              />
            </label>
            <label>
              <span>DISPLAY ORDER</span>
              <input
                type="number"
                min={1}
                value={articleDraft.order}
                onChange={(event) =>
                  update({ order: Number(event.target.value) })
                }
              />
            </label>
            <label className="admin-checkbox-field">
              <span>FEATURED ARTICLE</span>
              <input
                type="checkbox"
                checked={articleDraft.featured}
                onChange={(event) =>
                  update({ featured: event.target.checked })
                }
              />
            </label>
            <label className="full">
              <span>EXCERPT</span>
              <textarea
                rows={3}
                value={articleDraft.excerpt}
                onChange={(event) => update({ excerpt: event.target.value })}
              />
            </label>
            <label className="full">
              <span>IMAGE URL</span>
              <input
                value={articleDraft.image}
                onChange={(event) => update({ image: event.target.value })}
              />
            </label>
            <label className="full admin-file-field">
              <span>UPLOAD IMAGE</span>
              <input
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading image" : "Choose article image"}
                onChange={handleArticleImage}
              />
            </label>
          </div>
          {articleDraft.image && (
            <div className="admin-student-image-editor">
              <p className="section-label">ARTICLE IMAGE PREVIEW</p>
              <div>
                <article>
                  <SmartImage src={articleDraft.image} alt={articleDraft.title} />
                </article>
              </div>
            </div>
          )}
          <div className="admin-student-image-editor">
            <p className="section-label">ARTICLE SECTIONS</p>
            <div>
              {articleDraft.sections.map((section, index) => (
                <article key={index}>
                  <label>
                    <span>HEADING</span>
                    <input
                      value={section.heading}
                      onChange={(event) =>
                        updateArticleSection(index, {
                          heading: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>BODY</span>
                    <textarea
                      rows={4}
                      value={section.body}
                      onChange={(event) =>
                        updateArticleSection(index, {
                          body: event.target.value,
                        })
                      }
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    title={`Remove section ${index + 1}`}
                    onClick={() =>
                      setPendingDeletion({
                        title: "Delete this section?",
                        message: "The selected section will be removed from this article draft.",
                        onConfirm: () => removeArticleSection(index),
                      })
                    }
                  >
                    REMOVE
                  </button>
                </article>
              ))}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={addArticleSection}
            >
              ADD SECTION +
            </button>
          </div>
          <FieldError id="article-form-error" message={formErrors.articleForm} />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving ? "SAVING…" : "SAVE ARTICLE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
