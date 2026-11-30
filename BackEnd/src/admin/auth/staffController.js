import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import AdminUser from "./model.js";
import { validId } from "../../utils/ids.js";

const publicUser = user => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  jobTitle: user.jobTitle || "",
  status: user.status,
  avatar: user.avatar || "",
});

function validate(body, partial = false) {
  const errors = {};
  if (!partial || "name" in body) {
    if (!body.name || !String(body.name).trim()) errors.name = "Name is required.";
  }
  if (!partial || "email" in body) {
    if (!body.email || !String(body.email).trim()) errors.email = "Email is required.";
  }
  if ("role" in body && !["Admin", "Staff"].includes(body.role)) errors.role = "Role must be Admin or Staff.";
  if ("status" in body && !["Active", "Inactive"].includes(body.status)) errors.status = "Status must be Active or Inactive.";
  if ("password" in body && String(body.password).length < 8) errors.password = "Password must be at least 8 characters.";
  return errors;
}

function duplicateEmail(error, res) {
  if (error?.code !== 11000) return null;
  return res.status(400).json({
    status: false,
    message: "Please fix the highlighted fields.",
    errors: { email: "Email already exists." },
  });
}

export async function listStaff(_req, res) {
  const users = await AdminUser.find().sort({ createdAt: -1 }).lean();
  res.json({ status: true, data: users.map(publicUser) });
}

export async function getStaff(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Staff member not found." });
  }
  const user = await AdminUser.findById(req.params.id).lean();
  if (!user) return res.status(404).json({ status: false, message: "Staff member not found." });
  res.json({ status: true, data: publicUser(user) });
}

export async function createStaff(req, res) {
  const errors = validate(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }

  const hasSuppliedPassword = typeof req.body.password === "string" && req.body.password.length >= 8;
  const temporaryPassword = hasSuppliedPassword ? "" : randomBytes(9).toString("base64url");
  try {
    const password = await bcrypt.hash(req.body.password || temporaryPassword, 10);
    const user = await AdminUser.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || "",
      jobTitle: req.body.jobTitle || "",
      avatar: req.body.avatar || "",
      role: req.body.role || "Staff",
      status: req.body.status || "Active",
      password,
      mustChangePassword: !hasSuppliedPassword,
    });
    return res.status(201).json({
      status: true,
      data: publicUser(user),
      temporaryPassword,
    });
  } catch (error) {
    return duplicateEmail(error, res) || Promise.reject(error);
  }
}

export async function updateStaff(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Staff member not found." });
  }
  if (req.user?.id === req.params.id) {
    return res.status(400).json({
      status: false,
      message: "You cannot edit your own account.",
    });
  }
  const errors = validate(req.body, true);
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }
  const updates = {};
  for (const field of ["name", "email", "phone", "jobTitle", "avatar", "role", "status"]) {
    if (field in req.body) updates[field] = req.body[field];
  }
  if (req.user?.role !== "Admin") delete updates.role;
  if ("password" in req.body) {
    updates.password = await bcrypt.hash(String(req.body.password), 10);
    updates.mustChangePassword = false;
  }

  const current = await AdminUser.findById(req.params.id).lean();
  if (!current) return res.status(404).json({ status: false, message: "Staff member not found." });

  if (
    current.role === "Admin" &&
    (updates.role === "Staff" || updates.status === "Inactive")
  ) {
    const otherActiveAdmins = await AdminUser.countDocuments({
      role: "Admin",
      status: "Active",
      _id: { $ne: current._id },
    });
    if (otherActiveAdmins < 1) {
      return res.status(400).json({
        status: false,
        message: "At least one active admin must remain.",
      });
    }
  }

  try {
    const user = await AdminUser.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    }).lean();
    if (!user) return res.status(404).json({ status: false, message: "Staff member not found." });
    return res.json({ status: true, data: publicUser(user) });
  } catch (error) {
    return duplicateEmail(error, res) || Promise.reject(error);
  }
}

export async function deleteStaff(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Staff member not found." });
  }
  if (req.user?.id === req.params.id) {
    return res.status(400).json({
      status: false,
      message: "You cannot delete your own account.",
    });
  }

  const user = await AdminUser.findById(req.params.id);
  if (!user) return res.status(404).json({ status: false, message: "Staff member not found." });

  if (user.role === "Admin") {
    const otherAdmins = await AdminUser.countDocuments({
      role: "Admin",
      _id: { $ne: user._id },
    });
    if (otherAdmins < 1) {
      return res.status(400).json({
        status: false,
        message: "At least one admin account must remain.",
      });
    }
  }

  await user.deleteOne();
  res.json({ status: true, message: "Deleted" });
}
