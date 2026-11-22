import Product from "../admin/products/model.js";
import Category from "../admin/categories/model.js";
import GalleryItem from "../admin/gallery/model.js";
import StudentWork from "../admin/studentWorks/model.js";
import Setting from "../admin/settings/model.js";
import ProductInquiry from "../admin/productInquiries/model.js";
import GeneralInquiry from "../admin/generalInquiries/model.js";
import Subscriber from "../admin/subscribers/model.js";
import { validId } from "../utils/ids.js";
import { escapeRegex } from "../utils/search.js";

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));
  const filter = {};

  if (typeof req.query.category === "string" && req.query.category) {
    filter.category = req.query.category;
  }
  if (typeof req.query.q === "string" && req.query.q) {
    const pattern = escapeRegex(req.query.q);
    filter.$or = [
      { name: { $regex: pattern, $options: "i" } },
      { sku: { $regex: pattern, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ status: true, data: { items, total, page, pages: Math.ceil(total / limit) } });
}

export async function getProduct(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Product not found." });
  }
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    return res.status(404).json({ status: false, message: "Product not found." });
  }
  res.json({ status: true, data: product });
}

export async function listCategories(req, res) {
  const type = ["PRODUCT", "GALLERY"].includes(req.query.type) ? req.query.type : "PRODUCT";
  const categories = await Category.find({ type }).sort({ name: 1 }).select("name -_id").lean();
  res.json({ status: true, data: categories.map(category => category.name) });
}

export async function listGallery(req, res) {
  const filter = {};
  if (typeof req.query.cat === "string" && req.query.cat) filter.cat = req.query.cat;
  const items = await GalleryItem.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ status: true, data: items });
}

export async function listStudentWorks(req, res) {
  const works = await StudentWork.find().sort({ createdAt: -1 }).lean();
  res.json({ status: true, data: works });
}

export async function getStudentWork(req, res) {
  const work = await StudentWork.findOne({ slug: req.params.slug }).lean();
  if (!work) {
    return res.status(404).json({ status: false, message: "Student work not found." });
  }
  res.json({ status: true, data: work });
}

export async function getSettings(_req, res) {
  const settings = await Setting.findOne({ key: "settings" }).lean();
  res.json({ status: true, data: settings });
}

function requiredFields(body, fields) {
  const errors = {};
  for (const field of fields) {
    if (!body[field] || !String(body[field]).trim()) errors[field] = `${field} is required.`;
  }
  return errors;
}

function invalid(res, errors) {
  return res.status(400).json({
    status: false,
    message: "Please fix the highlighted fields.",
    errors,
  });
}

export async function createProductInquiry(req, res) {
  const errors = requiredFields(req.body, ["productName", "customerName", "email"]);
  if (Object.keys(errors).length) return invalid(res, errors);
  const inquiry = await ProductInquiry.create(req.body);
  res.status(201).json({ status: true, data: inquiry });
}

export async function createGeneralInquiry(req, res) {
  const errors = requiredFields(req.body, ["name", "email"]);
  if (Object.keys(errors).length) return invalid(res, errors);
  const inquiry = await GeneralInquiry.create(req.body);
  res.status(201).json({ status: true, data: inquiry });
}

export async function subscribe(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email) return invalid(res, { email: "Email is required." });

  const existing = await Subscriber.findOne({ email });
  if (existing?.status === "Active") {
    return res.json({ status: true, data: existing, result: "duplicate" });
  }

  if (existing) {
    const subscriber = await Subscriber.findByIdAndUpdate(
      existing._id,
      { status: "Active", subscribedAt: new Date() },
      { returnDocument: "after" },
    ).lean();
    return res.json({ status: true, data: subscriber, result: "reactivated" });
  }

  const subscriber = await Subscriber.create({ email });
  res.status(201).json({ status: true, data: subscriber, result: "new" });
}
