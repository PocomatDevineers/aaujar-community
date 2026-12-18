import crypto from "node:crypto";
import jwt from "jsonwebtoken";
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
import { publicApiOrigin, publicClientOrigin } from "../utils/urls.js";
import {
  sendEmailQuietly,
  sendInquiryConfirmationEmail,
  sendOwnerInquiryEmail,
  sendSubscriptionConfirmationEmail,
} from "../utils/email.js";
import { verifyMailingUnsubscribeToken } from "../utils/mailingToken.js";
import {
  addSubscriberToSegment,
  removeSubscriberFromSegment,
} from "../utils/resend.js";

const SUBSCRIPTION_TOKEN_MS = 7 * 24 * 60 * 60 * 1000;
const INQUIRY_SOURCES = {
  shop: "/shop",
  contact: "/contact",
  admission: "/admission",
};
const tokenHash = token =>
  crypto.createHash("sha256").update(token).digest("hex");

async function syncContactToSegment(subscriber) {
  try {
    const synced = await addSubscriberToSegment(subscriber.email);
    if (synced) {
      subscriber.segmentSyncedAt = new Date();
      await subscriber.save();
    }
  } catch (error) {
    console.error(
      `Resend contact sync failed for ${subscriber.email}:`,
      error.message,
    );
  }
}

async function removeContactFromSegment(subscriber) {
  try {
    const removed = await removeSubscriberFromSegment(subscriber.email);
    if (removed && subscriber.segmentSyncedAt) {
      subscriber.segmentSyncedAt = null;
      await subscriber.save();
    }
  } catch (error) {
    console.error(
      `Resend contact removal failed for ${subscriber.email}:`,
      error.message,
    );
  }
}

function redirectWithStatus(res, status) {
  return res.redirect(302, `${publicClientOrigin()}/?subscription=${status}`);
}

function inquirySource(value) {
  return Object.hasOwn(INQUIRY_SOURCES, value) ? value : "contact";
}

function redirectInquiry(res, source, status) {
  const path = INQUIRY_SOURCES[source] || INQUIRY_SOURCES.contact;
  return res.redirect(302, `${publicClientOrigin()}${path}?inquiry=${status}`);
}

function signInquiryConfirmation(kind, source, payload) {
  return jwt.sign(
    { kind, source, payload, jti: crypto.randomUUID() },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "30m" },
  );
}

function text(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+0-9()\-\s]{7,20}$/;

function validEmail(value) {
  return EMAIL_RE.test(value) && value.length <= 254;
}
function validPhone(value) {
  return !value || PHONE_RE.test(value);
}
function validUrl(value) {
  if (!value) return true;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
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
  const errors = requiredFields(req.body, ["productName", "customerName", "email", "phone"]);
  if (Object.keys(errors).length) return invalid(res, errors);

  const email = text(req.body.email, 254).toLowerCase();
  const phone = text(req.body.phone, 20);
  const source = inquirySource(req.body.source);
  const payload = {
    source,
    productId: text(req.body.productId, 40),
    productName: text(req.body.productName, 160),
    size: text(req.body.size, 40),
    customerName: text(req.body.customerName, 80),
    email,
    phone,
    quantity: Math.min(99, Math.max(1, Number.parseInt(req.body.quantity, 10) || 1)),
    message: text(req.body.message, 1000),
  };
  if (!validEmail(email)) errors.email = "Enter a valid email address.";
  if (!validPhone(phone)) errors.phone = "Enter a valid phone number.";
  if (payload.customerName.length < 2) errors.customerName = "Name is too short.";
  if (payload.productName.length < 2) errors.productName = "Product name is invalid.";
  if (Object.keys(errors).length) return invalid(res, errors);
  const token = signInquiryConfirmation("product", source, payload);

  await sendInquiryConfirmationEmail(email, token, publicApiOrigin());
  res.json({ status: true, data: { email }, result: "confirmation_sent" });
}

export async function createGeneralInquiry(req, res) {
  const errors = requiredFields(req.body, ["name", "email", "phone"]);
  if (Object.keys(errors).length) return invalid(res, errors);

  const email = text(req.body.email, 254).toLowerCase();
  const phone = text(req.body.phone, 20);
  const source = inquirySource(req.body.source);
  const payload = {
    source,
    name: text(req.body.name, 80),
    email,
    phone,
    subject: text(req.body.subject, 160),
    course: text(req.body.course, 120),
    educationalBackground: text(req.body.educationalBackground, 200),
    portfolio: text(req.body.portfolio, 300),
    motivation: text(req.body.motivation, 3000),
    message: text(req.body.message, 2000),
  };
  if (!validEmail(email)) errors.email = "Enter a valid email address.";
  if (!validPhone(phone)) errors.phone = "Enter a valid phone number.";
  if (payload.name.length < 2) errors.name = "Name is too short.";
  if (source === "admission") {
    if (!payload.course) errors.course = "Course is required.";
    if (payload.educationalBackground.length < 2) errors.educationalBackground = "Educational background is required.";
    if (payload.motivation.length < 20) errors.motivation = "Please provide a bit more detail.";
  } else {
    if (payload.message.length < 10) errors.message = "Message is too short.";
  }
  if (payload.portfolio && !validUrl(payload.portfolio)) errors.portfolio = "Enter a valid URL.";
  if (Object.keys(errors).length) return invalid(res, errors);
  const token = signInquiryConfirmation("general", source, payload);

  await sendInquiryConfirmationEmail(email, token, publicApiOrigin());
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
  if (!validEmail(email)) return invalid(res, { email: "Enter a valid email address." });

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
    publicApiOrigin(),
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
  await syncContactToSegment(subscriber);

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
  await removeContactFromSegment(subscriber);

  return redirectWithStatus(res, "unsubscribed");
}
