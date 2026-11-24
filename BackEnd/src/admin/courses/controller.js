import { createCrudHandlers } from "../crud.js";
import Course from "./model.js";
import { recordContentEvent } from "../digest/event.js";

export const {
  list: listCoursesAdmin,
  get: getCourse,
  create: createCourse,
  update: updateCourse,
  remove: deleteCourse,
} = createCrudHandlers({
  Model: Course,
  label: "Course",
  required: ["slug", "title"],
  unique: { slug: "slug" },
  sort: { order: 1, createdAt: -1 },
  onCreated: item =>
    recordContentEvent("New course", item.title, `/courses/${item.slug}`),
});

export async function getCourseBySlug(req, res) {
  const course = await Course.findOne({ slug: req.params.slug }).lean();
  if (!course) return res.status(404).json({ status: false, message: "Course not found." });
  res.json({ status: true, data: course });
}

export async function updateCourseBySlug(req, res) {
  const course = await Course.findOneAndUpdate(
    { slug: req.params.slug },
    req.body,
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!course) return res.status(404).json({ status: false, message: "Course not found." });
  res.json({ status: true, data: course });
}

export async function deleteCourseBySlug(req, res) {
  const course = await Course.findOneAndDelete({ slug: req.params.slug });
  if (!course) return res.status(404).json({ status: false, message: "Course not found." });
  res.json({ status: true, message: "Deleted" });
}
