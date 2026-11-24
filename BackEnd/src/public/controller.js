import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import Product from "../admin/products/model.js";
import Category from "../admin/categories/model.js";
import GalleryItem from "../admin/gallery/model.js";
import StudentWork from "../admin/studentWorks/model.js";
import Course from "../admin/courses/model.js";
import Article from "../admin/articles/model.js";
import Setting from "../admin/settings/model.js";
import ProductInquiry from "../admin/productInquiries/model.js";
import GeneralInquiry from "../admin/generalInquiries/model.js";
import Subscriber from "../admin/subscribers/model.js";
import { validId } from "../utils/ids.js";
import { escapeRegex } from "../utils/search.js";
import {
  sendEmailQuietly,
  sendInquiryConfirmationEmail,
  sendOwnerInquiryEmail,
  sendSubscriptionConfirmationEmail,
} from "../utils/email.js";
import { verifyMailingUnsubscribeToken } from "../utils/mailingToken.js";

const SUBSCRIPTION_TOKEN_MS = 7 * 24 * 60 * 60 * 1000;
const INQUIRY_SOURCES = {
  shop: "/shop",
  contact: "/contact",
  admission: "/admission",
};
const tokenHash = token =>
  crypto.createHash("sha256").update(token).digest("hex");

function apiUrlFromRequest(req) {
  if (process.env.API_URL || process.env.API_BASE) {
    return (process.env.API_URL || process.env.API_BASE).replace(/\/$/, "");
  }
  const protocol =
    req.get("x-forwarded-proto")?.split(",")[0]?.trim() || req.protocol;
  return `${protocol}://${req.get("host")}`;
}

function clientUrl() {
  return (process.env.CLIENT_URL || process.env.SITE_URL || "http://localhost:8443").replace(/\/$/, "");
}

function redirectWithStatus(res, status) {
  return res.redirect(302, `${clientUrl()}/?subscription=${status}`);
}

function inquirySource(value) {
  return Object.hasOwn(INQUIRY_SOURCES, value) ? value : "contact";
}

function redirectInquiry(res, source, status) {
  const path = INQUIRY_SOURCES[source] || INQUIRY_SOURCES.contact;
  return res.redirect(302, `${clientUrl()}${path}?inquiry=${status}`);
}

function signInquiryConfirmation(kind, source, payload) {
  return jwt.sign(
    { kind, source, payload, jti: crypto.randomUUID() },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "30m" },
  );
}

function text(value) {
  return String(value ?? "").trim();
}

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

export async function listCourses(_req, res) {
  const courses = await Course.find().sort({ order: 1, createdAt: -1 }).lean();
  res.json({ status: true, data: courses });
}

export async function getCourse(req, res) {
  const course = await Course.findOne({ slug: req.params.slug }).lean();
  if (!course) {
    return res.status(404).json({ status: false, message: "Course not found." });
  }
  res.json({ status: true, data: course });
}

export async function listArticles(_req, res) {
  const articles = await Article.find().sort({ order: 1, createdAt: -1 }).lean();
  res.json({ status: true, data: articles });
}

export async function getArticle(req, res) {
  const article = await Article.findOne({ slug: req.params.slug }).lean();
  if (!article) {
    return res.status(404).json({ status: false, message: "Article not found." });
  }
  res.json({ status: true, data: article });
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

  const email = text(req.body.email).toLowerCase();
  const source = inquirySource(req.body.source);
  const payload = {
    source,
    productId: text(req.body.productId),
    productName: text(req.body.productName),
    size: text(req.body.size),
    customerName: text(req.body.customerName),
    email,
    phone: text(req.body.phone),
    quantity: Math.max(1, Number(req.body.quantity) || 1),
    message: text(req.body.message),
  };
  const token = signInquiryConfirmation("product", source, payload);

  await sendInquiryConfirmationEmail(email, token, apiUrlFromRequest(req));
  res.json({ status: true, data: { email }, result: "confirmation_sent" });
}

export async function createGeneralInquiry(req, res) {
  const errors = requiredFields(req.body, ["name", "email"]);
  if (Object.keys(errors).length) return invalid(res, errors);

  const email = text(req.body.email).toLowerCase();
  const source = inquirySource(req.body.source);
  const payload = {
    source,
    name: text(req.body.name),
    email,
    phone: text(req.body.phone),
    subject: text(req.body.subject),
    course: text(req.body.course),
    educationalBackground: text(req.body.educationalBackground),
    portfolio: text(req.body.portfolio),
    motivation: text(req.body.motivation),
    message: text(req.body.message),
  };
  const token = signInquiryConfirmation("general", source, payload);

  await sendInquiryConfirmationEmail(email, token, apiUrlFromRequest(req));
  res.json({ status: true, data: { email }, result: "confirmation_sent" });
}

export async function confirmInquiry(req, res) {
  let source = "contact";
  try {
    const decoded = jwt.verify(
      String(req.query.token || ""),
      process.env.ACCESS_TOKEN_SECRET,
    );
    if (!["product", "general"].includes(decoded.kind) || !decoded.jti) {
      return redirectInquiry(res, decoded.source, "invalid");
    }

    source = inquirySource(decoded.source);
    const Model = decoded.kind === "product" ? ProductInquiry : GeneralInquiry;
    if (await Model.exists({ tokenJti: decoded.jti })) {
      return redirectInquiry(res, source, "invalid");
    }

    const inquiry = await Model.create({ ...decoded.payload, tokenJti: decoded.jti });
    await sendEmailQuietly(() =>
      sendOwnerInquiryEmail(inquiry, decoded.kind === "product" ? "shop" : source),
    );

    return redirectInquiry(res, source, "confirmed");
  } catch {
    return redirectInquiry(res, source, "invalid");
  }
}

export async function subscribe(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email) return invalid(res, { email: "Email is required." });

  const existing = await Subscriber.findOne({ email });
  if (existing?.status === "Active") {
    return res.json({
      status: true,
      data: { email, status: "Active" },
      result: "already_subscribed",
    });
  }

  const confirmToken = crypto.randomBytes(32).toString("hex");
  const unsubscribeToken = crypto.randomBytes(32).toString("hex");
  const subscriber = existing || new Subscriber({ email, subscribedAt: new Date() });

  subscriber.status = "Pending";
  subscriber.confirmTokenHash = tokenHash(confirmToken);
  subscriber.confirmExpiresAt = new Date(Date.now() + SUBSCRIPTION_TOKEN_MS);
  subscriber.unsubscribeTokenHash = tokenHash(unsubscribeToken);
  subscriber.confirmationSentAt = new Date();
  subscriber.confirmedAt = undefined;
  subscriber.unsubscribedAt = undefined;
  await subscriber.save();

  await sendSubscriptionConfirmationEmail(
    email,
    confirmToken,
    unsubscribeToken,
    apiUrlFromRequest(req),
  );

  res.json({
    status: true,
    data: { email, status: "Pending" },
    result: "confirmation_sent",
  });
}

export async function confirmSubscription(req, res) {
  const token = String(req.query.token || "");
  const subscriber = token
    ? await Subscriber.findOne({ confirmTokenHash: tokenHash(token) })
    : null;

  if (
    !subscriber ||
    subscriber.status !== "Pending" ||
    !subscriber.confirmExpiresAt ||
    subscriber.confirmExpiresAt.getTime() < Date.now()
  ) {
    return redirectWithStatus(res, "link-invalid");
  }

  subscriber.status = "Active";
  subscriber.confirmedAt = new Date();
  subscriber.confirmTokenHash = undefined;
  subscriber.confirmExpiresAt = undefined;
  await subscriber.save();

  return redirectWithStatus(res, "confirmed");
}

export async function unsubscribeSubscription(req, res) {
  const token = String(req.query.token || "");
  let subscriber = token
    ? await Subscriber.findOne({ unsubscribeTokenHash: tokenHash(token) })
    : null;

  if (!subscriber && token) {
    const subscriberId = verifyMailingUnsubscribeToken(token);
    if (subscriberId) subscriber = await Subscriber.findById(subscriberId);
  }

  if (!subscriber || !["Pending", "Active"].includes(subscriber.status)) {
    return redirectWithStatus(res, "link-invalid");
  }

  subscriber.status = "Unsubscribed";
  subscriber.unsubscribedAt = new Date();
  subscriber.unsubscribeTokenHash = undefined;
  subscriber.confirmTokenHash = undefined;
  subscriber.confirmExpiresAt = undefined;
  await subscriber.save();

  return redirectWithStatus(res, "unsubscribed");
}
