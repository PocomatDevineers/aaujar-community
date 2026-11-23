import Product from "./model.js";
import { validId } from "../../utils/ids.js";
import { recordContentEvent } from "../digest/event.js";

export { listProducts, getProduct } from "../../public/controller.js";

function validate(body, partial = false) {
  const errors = {};
  const required = ["name", "category", "price", "sku"];
  for (const field of required) {
    if (partial && !(field in body)) continue;
    if (!body[field] || !String(body[field]).trim()) errors[field] = `${field} is required.`;
  }
  if ("stock" in body && (Number.isNaN(Number(body.stock)) || Number(body.stock) < 0)) {
    errors.stock = "Stock must be a non-negative number.";
  }
  if ("sizes" in body && !Array.isArray(body.sizes)) {
    errors.sizes = "Sizes must be a list.";
  }
  return errors;
}

function duplicateSku(error, res) {
  if (error?.code === 11000) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors: { sku: "SKU already exists." },
    });
  }
  return null;
}

export async function createProduct(req, res) {
  const errors = validate(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }
  try {
    const product = await Product.create(req.body);
    await recordContentEvent("New product", product.name, "/shop");
    return res.status(201).json({ status: true, data: product });
  } catch (error) {
    return duplicateSku(error, res) || Promise.reject(error);
  }
}

export async function updateProduct(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Product not found." });
  }
  const errors = validate(req.body, true);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    }).lean();
    if (!product) {
      return res.status(404).json({ status: false, message: "Product not found." });
    }
    return res.json({ status: true, data: product });
  } catch (error) {
    return duplicateSku(error, res) || Promise.reject(error);
  }
}

export async function deleteProduct(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Product not found." });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ status: false, message: "Product not found." });
  }
  res.json({ status: true, message: "Deleted" });
}
