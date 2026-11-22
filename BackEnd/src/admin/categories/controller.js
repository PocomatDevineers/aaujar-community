import Category from "./model.js";
import { validId } from "../../utils/ids.js";

function validate(body, partial = false) {
  const errors = {};
  if (!partial || "name" in body) {
    if (!body.name || !String(body.name).trim()) errors.name = "Name is required.";
  }
  if (!partial || "type" in body) {
    if (!["PRODUCT", "GALLERY"].includes(body.type)) errors.type = "Type must be PRODUCT or GALLERY.";
  }
  return errors;
}

function duplicateName(error, res) {
  if (error?.code === 11000) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors: { name: "Category already exists." },
    });
  }
  return null;
}

export async function listCategoriesAdmin(req, res) {
  const filter = {};
  if (["PRODUCT", "GALLERY"].includes(req.query.type)) filter.type = req.query.type;
  const categories = await Category.find(filter).sort({ name: 1 }).lean();
  res.json({ status: true, data: categories });
}

export async function getCategory(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Category not found." });
  }
  const category = await Category.findById(req.params.id).lean();
  if (!category) {
    return res.status(404).json({ status: false, message: "Category not found." });
  }
  res.json({ status: true, data: category });
}

export async function createCategory(req, res) {
  const errors = validate(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }
  try {
    const category = await Category.create(req.body);
    return res.status(201).json({ status: true, data: category });
  } catch (error) {
    return duplicateName(error, res) || Promise.reject(error);
  }
}

export async function updateCategory(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Category not found." });
  }
  const errors = validate(req.body, true);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    }).lean();
    if (!category) {
      return res.status(404).json({ status: false, message: "Category not found." });
    }
    return res.json({ status: true, data: category });
  } catch (error) {
    return duplicateName(error, res) || Promise.reject(error);
  }
}

export async function deleteCategory(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Category not found." });
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ status: false, message: "Category not found." });
  }
  res.json({ status: true, message: "Deleted" });
}
