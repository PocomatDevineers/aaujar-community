import SmartImage from "@/shared/components/SmartImage"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"
import { useModalA11y } from "@/shared/hooks/useModalA11y"

export default function StudentWorkModal() {
  const { studentWorks } = useSiteData()
  const {
    studentWorkDraft,
    setStudentWorkDraft,
    handleStudentImages,
    saveStudentWork,
    setPendingDeletion,
    deleteStudentWorkImage,
    busyAction,
    formErrors,
    clearFormError,
  } = useAdmin()
  const close = () => {
    if (!busyAction) setStudentWorkDraft(null)
  }
  const dialogRef = useModalA11y<HTMLDivElement>(
    close,
    Boolean(studentWorkDraft),
  )
  const saving = busyAction === "saveStudentWork"
  const uploading = busyAction === "upload:student"
  const busy = saving || uploading

  if (!studentWorkDraft) return null

  return (
    <div className="admin-modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-product-modal admin-student-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-student-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <div>
            <p className="section-label">STUDENT WORK</p>
            <h2 id="admin-student-modal-title">
              {studentWorks.some(
                (group) => group.slug === studentWorkDraft.slug,
              )
                ? "Edit group"
                : "Add new group"}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            title="Close student work form"
            aria-label="Close student work form"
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
        <form onSubmit={saveStudentWork}>
          <div className="admin-product-form">
            <label className="full">
              <span>GROUP / PROJECT NAME</span>
              <input
                required
                value={studentWorkDraft.title}
                aria-invalid={Boolean(formErrors.title)}
                aria-describedby={formErrors.title ? "student-title-error" : undefined}
                onChange={(event) => {
                  clearFormError("title")
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    title: event.target.value,
                  })
                }}
              />
              <FieldError id="student-title-error" message={formErrors.title} />
            </label>
            <label>
              <span>STUDENT NAME</span>
              <input
                required
                value={studentWorkDraft.student}
                onChange={(event) =>
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    student: event.target.value,
                  })
                }
              />
            </label>
            <label>
              <span>COURSE</span>
              <input
                required
                value={studentWorkDraft.course}
                onChange={(event) =>
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    course: event.target.value,
                  })
                }
              />
            </label>
            <label className="full">
              <span>CATEGORY</span>
              <input
                required
                placeholder="FASHION DESIGN / COUTURE"
                value={studentWorkDraft.category}
                onChange={(event) =>
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    category: event.target.value.toUpperCase(),
                  })
                }
              />
            </label>
            <label className="full">
              <span>CONCEPT</span>
              <textarea
                required
                rows={3}
                value={studentWorkDraft.concept}
                onChange={(event) =>
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    concept: event.target.value,
                  })
                }
              />
            </label>
            <label className="full">
              <span>INSPIRATION</span>
              <textarea
                required
                rows={3}
                value={studentWorkDraft.inspiration}
                onChange={(event) =>
                  setStudentWorkDraft({
                    ...studentWorkDraft,
                    inspiration: event.target.value,
                  })
                }
              />
            </label>
            <label className="full admin-file-field">
              <span>GROUP IMAGES</span>
              <input
                required={!studentWorkDraft.images.length}
                multiple
                type="file"
                accept="image/*"
                disabled={busy}
                title={uploading ? "Uploading images" : "Choose group images"}
                aria-invalid={Boolean(formErrors.studentImages)}
                aria-describedby={
                  formErrors.studentImages ? "student-images-error" : undefined
                }
                onChange={handleStudentImages}
              />
              <FieldError
                id="student-images-error"
                message={formErrors.studentImages}
              />
            </label>
          </div>
          {studentWorkDraft.images.length > 0 && (
            <div className="admin-student-image-editor">
              <p className="section-label">
                IMAGES IN THIS GROUP · SELECT A COVER OR REMOVE AN IMAGE
              </p>
              <div>
                {studentWorkDraft.images.map((image, index) => (
                  <article
                    key={`${image}-${index}`}
                    className={studentWorkDraft.image === image ? "cover" : ""}
                  >
                    <SmartImage src={image} alt="" />
                    <button
                      type="button"
                      disabled={busy}
                      title={`Set image ${index + 1} as cover`}
                      onClick={() =>
                        setStudentWorkDraft({
                          ...studentWorkDraft,
                          image,
                          heroImage: image,
                        })
                      }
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
                            "The selected image will be removed from this student work group.",
                          onConfirm: () =>
                            deleteStudentWorkImage(image, index),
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
          <FieldError
            id="student-form-error"
            message={formErrors.studentForm}
          />
          {uploading && <InlineStatus message="UPLOADING…" status="busy" />}
          <div className="admin-modal-actions">
            <button type="button" onClick={close} disabled={busy}>
              CANCEL
            </button>
            <button type="submit" disabled={busy}>
              {saving ? "SAVING…" : "SAVE GROUP"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
