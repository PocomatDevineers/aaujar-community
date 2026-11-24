import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"
import type { Course } from "@/shared/context/SiteDataContext"

const lines = (values: string[]) => values.join("\n")

const parseLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

const listFields: { label: string; key: keyof Course }[] = [
  { label: "WHAT STUDENTS LEARN", key: "learn" },
  { label: "CURRICULUM", key: "curriculum" },
  { label: "PROJECTS", key: "projects" },
  { label: "SKILLS", key: "skills" },
  { label: "CAREERS", key: "careers" },
]

export default function CourseModal() {
  const { courses } = useSiteData()
  const {
    courseDraft,
    setCourseDraft,
    handleCourseImages,
    saveCourse,
    setPendingDeletion,
    removeCourseImage,
    busyAction,
    formErrors,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setCourseDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(close, Boolean(courseDraft))
  const saving = busyAction === "saveCourse"
  const uploading = busyAction === "upload:course"
  const busy = saving || uploading

  if (!courseDraft) return null

  const update = (patch: Partial<Course>) =>
    setCourseDraft({ ...courseDraft, ...patch })
  const existing = courses.some((item) => item.slug === courseDraft.slug)

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-course-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-course-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">COURSES</p>
            <h2 id="admin-course-modal-title">
              {existing ? "Edit course" : "Add new course"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close course form"
            aria-label="Close course form"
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
        <form onSubmit={saveCourse}>
          <div className="admin-product-form">
            <label>
              <span>SLUG</span>
              <input
                required
                value={courseDraft.slug}
                onChange={(event) =>
                  update({ slug: event.target.value.trim().toLowerCase() })
                }
              />
            </label>
            <label>
              <span>COURSE NUMBER</span>
              <input
                value={courseDraft.num}
                onChange={(event) => update({ num: event.target.value })}
              />
            </label>
            <label className="full">
              <span>TITLE</span>
              <input
                required
                value={courseDraft.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <label className="full">
              <span>TAGLINE</span>
              <input
                value={courseDraft.tagline}
                onChange={(event) => update({ tagline: event.target.value })}
              />
            </label>
            <label>
              <span>DURATION</span>
              <input
                value={courseDraft.duration}
                onChange={(event) => update({ duration: event.target.value })}
              />
            </label>
            <label>
              <span>DISPLAY ORDER</span>
              <input
                type="number"
                min={1}
                value={courseDraft.order}
                onChange={(event) =>
                  update({ order: Number(event.target.value) })
                }
              />
            </label>
            <label className="full">
              <span>SHORT DESCRIPTION</span>
              <textarea
                rows={2}
                value={courseDraft.description}
                onChange={(event) =>
                  update({ description: event.target.value })
                }
              />
            </label>
            <label className="full">
              <span>OVERVIEW</span>
              <textarea
                rows={3}
                value={courseDraft.overview}
                onChange={(event) => update({ overview: event.target.value })}
              />
            </label>
            {listFields.map((field) => (
              <label className="full" key={field.key}>
                <span>{field.label}</span>
                <textarea
                  rows={3}
                  value={lines(courseDraft[field.key] as string[])}
                  onChange={(event) =>
                    update({
                      [field.key]: parseLines(event.target.value),
                    } as Partial<Course>)
                  }
                />
              </label>
            ))}
            <label>
              <span>REQUIREMENTS</span>
              <textarea
                rows={3}
                value={courseDraft.requirements}
                onChange={(event) =>
                  update({ requirements: event.target.value })
                }
              />
            </label>
            <label>
              <span>OUTCOMES</span>
              <textarea
                rows={3}
                value={courseDraft.outcomes}
                onChange={(event) => update({ outcomes: event.target.value })}
              />
            </label>
            <label className="full">
              <span>ADMISSION</span>
              <textarea
                rows={2}
                value={courseDraft.admission}
                onChange={(event) => update({ admission: event.target.value })}
              />
            </label>
            <label>
              <span>CARD IMAGE URL</span>
              <input
                value={courseDraft.image}
                onChange={(event) => update({ image: event.target.value })}
              />
            </label>
            <label>
              <span>HERO IMAGE URL</span>
              <input
                value={courseDraft.heroImage}
                onChange={(event) => update({ heroImage: event.target.value })}
              />
            </label>
            <label className="full admin-file-field">
              <span>COURSE IMAGES</span>
              <input
                multiple
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading images" : "Choose course images"}
                onChange={handleCourseImages}
              />
            </label>
          </div>
          {courseDraft.images.length > 0 && (
            <div className="admin-student-image-editor">
              <p className="section-label">
                IMAGES IN THIS COURSE · SELECT A COVER OR REMOVE AN IMAGE
              </p>
              <div>
                {courseDraft.images.map((image, index) => (
                  <article
                    key={`${image}-${index}`}
                    className={courseDraft.image === image ? "cover" : ""}
                  >
                    <SmartImage src={image} alt="" />
                    <button
                      type="button"
                      disabled={busy}
                      title={`Set image ${index + 1} as cover`}
                      onClick={() => update({ image, heroImage: image })}
                    >
                      SET COVER
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      title={`Remove image ${index + 1}`}
                      onClick={() =>
                        setPendingDeletion({
                          title: "Delete this image?",
                          message:
                            "The selected image will be removed from this course draft.",
                          onConfirm: () => removeCourseImage(image, index),
                        })
                      }
                    >
                      REMOVE
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}
          <FieldError id="course-form-error" message={formErrors.courseForm} />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving ? "SAVING…" : "SAVE COURSE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
