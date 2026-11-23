import { createCrudHandlers } from "../crud.js";
import StudentWork from "./model.js";
import { recordContentEvent } from "../digest/event.js";

function imageEvents(before, item) {
  const path = `/student-work/${item.slug}`;
  const previous = new Set(before.images || []);
  const added = (item.images || []).filter(image => !previous.has(image));
  const tasks = added.map(() =>
    recordContentEvent("New project image", item.title, path),
  );

  if (item.heroImage && item.heroImage !== before.heroImage) {
    tasks.push(recordContentEvent("New project image", item.title, path));
  }
  if (item.image && item.image !== before.image) {
    tasks.push(recordContentEvent("New project image", item.title, path));
  }
  return Promise.all(tasks);
}

export const {
  list: listStudentWorksAdmin,
  get: getStudentWork,
  create: createStudentWork,
  update: updateStudentWork,
  remove: deleteStudentWork,
} = createCrudHandlers({
  Model: StudentWork,
  label: "Student work",
  required: ["slug", "title"],
  unique: { slug: "slug" },
  sort: { createdAt: -1 },
  onCreated: item =>
    recordContentEvent("New student work", item.title, `/student-work/${item.slug}`),
  onUpdated: imageEvents,
});

export async function getStudentWorkBySlug(req, res) {
  const work = await StudentWork.findOne({ slug: req.params.slug }).lean();
  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  res.json({ status: true, data: work });
}

export async function updateStudentWorkBySlug(req, res) {
  const before = await StudentWork.findOne({ slug: req.params.slug }).lean();
  if (!before) return res.status(404).json({ status: false, message: "Student work not found." });

  const work = await StudentWork.findOneAndUpdate(
    { slug: req.params.slug },
    req.body,
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  await imageEvents(before, work);
  res.json({ status: true, data: work });
}

export async function deleteStudentWorkBySlug(req, res) {
  const work = await StudentWork.findOneAndDelete({ slug: req.params.slug });
  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  res.json({ status: true, message: "Deleted" });
}
