import SmartImage from "@/shared/components/SmartImage"
import EmptyState from "@/shared/components/EmptyState"
import { useSiteData } from "@/shared/context/SiteDataContext"
import { useAdmin } from "@/admin/context/AdminContext"

export default function CoursesView() {
  const { courses } = useSiteData()
  const {
    openNewCourse,
    openEditCourse,
    setPendingDeletion,
    deleteCourse,
    busyAction,
  } = useAdmin()

  return (
    <div className="admin-view">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="section-label">ACADEMY PROGRAMMES</p>
            <h2>Courses</h2>
          </div>
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={openNewCourse}
          >
            ADD COURSE +
          </button>
        </div>
        <div className="admin-student-groups">
          {courses.map((course) => (
            <article key={course.slug}>
              <div className="admin-student-cover">
                <SmartImage src={course.image} alt={course.title} />
                <span>{course.duration}</span>
              </div>
              <p className="section-label">
                COURSE {course.num} · ORDER {course.order}
              </p>
              <h3>{course.title}</h3>
              <p>{course.tagline}</p>
              <div className="admin-gallery-actions">
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Edit ${course.title}`}
                  onClick={() => openEditCourse(course)}
                >
                  EDIT COURSE
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  title={`Delete ${course.title}`}
                  onClick={() =>
                    setPendingDeletion({
                      title: `Delete ${course.title}?`,
                      message:
                        "This course and its curriculum details will be permanently removed from the site.",
                      onConfirm: () => deleteCourse(course.slug),
                    })
                  }
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
        {courses.length === 0 && (
          <EmptyState
            label="NO COURSES YET"
            title="Add your first course."
            message="Course details appear across the site once you save them."
            actionLabel="ADD COURSE +"
            onAction={openNewCourse}
          />
        )}
      </section>
    </div>
  )
}
