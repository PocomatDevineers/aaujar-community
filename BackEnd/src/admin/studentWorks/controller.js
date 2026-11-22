import { createCrudHandlers } from "../crud.js";
import StudentWork from "./model.js";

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
});

export async function getStudentWorkBySlug(req, res) {
  const work = await StudentWork.findOne({ slug: req.params.slug }).lean();
  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  res.json({ status: true, data: work });
}

export async function updateStudentWorkBySlug(req, res) {
  const work = await StudentWork.findOneAndUpdate(
    { slug: req.params.slug },
    req.body,
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  res.json({ status: true, data: work });
}

export async function deleteStudentWorkBySlug(req, res) {
  const work = await StudentWork.findOneAndDelete({ slug: req.params.slug });
  if (!work) return res.status(404).json({ status: false, message: "Student work not found." });
  res.json({ status: true, message: "Deleted" });
}
