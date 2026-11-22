import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import FieldError from "@/shared/components/FieldError"
import InlineStatus from "@/shared/components/InlineStatus"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function StudentWorkView() {
  const { studentWorks } = useSiteData()
  const {
    setStudentWorkDraft,
    setPendingDeletion,
    deleteStudentWork,
    addImagesToStudentGroup,
    busyAction,
    isBusy,
    formErrors,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">STUDENT PORTFOLIO</p>
            <h2>Student work groups</h2>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() =>
              setStudentWorkDraft({
                slug: `student-work-${Date.now()}`,
                num: String(studentWorks.length + 1).padStart(2, "0"),
                title: "",
                student: "",
                course: "",
                category: "",
                image: "",
                heroImage: "",
                concept: "",
                inspiration: "",
                images: [],
              })
            }
          >
            ADD GROUP +
          </button>
        </div>
        <div className="admin-student-groups">
          {studentWorks.map((group) => (
            <article key={group.slug}>
              <div className="admin-student-cover">
                <SmartImage src={group.image} alt={group.title} />
                <span>{group.images.length} IMAGES</span>
              </div>
              <p className="section-label">
                PROJECT {group.num} · {group.category}
              </p>
              <h3>{group.title}</h3>
              <p>
                By {group.student} · {group.course}
              </p>
              <div className="admin-student-thumbs">
                {group.images.slice(0, 4).map((image, index) => (
                  <img key={`${image}-${index}`} src={image} alt="" />
                ))}
              </div>
              <label className="admin-student-upload">
                {isBusy(`upload:group:${group.slug}`)
                  ? "UPLOADING…"
                  : "UPLOAD WORK IMAGES +"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={Boolean(busyAction)}
                  title={`Upload images for ${group.title}`}
                  onChange={(event) =>
                    addImagesToStudentGroup(event, group.slug)
                  }
                />
              </label>
              <FieldError
                id={`group-images-error-${group.slug}`}
                message={formErrors[`groupImages:${group.slug}`]}
              />
              {isBusy(`upload:group:${group.slug}`) && (
                <InlineStatus message="UPLOADING…" status="busy" />
              )}
              <div className="admin-gallery-actions">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Edit ${group.title}`}
                  onClick={() =>
                    setStudentWorkDraft({
                      ...group,
                      images: [...group.images],
                    })
                  }
                >
                  EDIT GROUP
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${group.title}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${group.title}?`,
                      message:
                        "This student work group and all of its images will be permanently removed.",
                      onConfirm: () => deleteStudentWork(group.slug),
                    })
                  }
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
        {studentWorks.length === 0 && (
          <EmptyState
            label="NO STUDENT WORK YET"
            title="Share your students' work."
            message="Add a group to start building the student portfolio."
            actionLabel="ADD GROUP +"
            onAction={() =>
              setStudentWorkDraft({
                slug: `student-work-${Date.now()}`,
                num: "01",
                title: "",
                student: "",
                course: "",
                category: "",
                image: "",
                heroImage: "",
                concept: "",
                inspiration: "",
                images: [],
              })
            }
          />
        )}
      </section>
    </div>
  )
}
