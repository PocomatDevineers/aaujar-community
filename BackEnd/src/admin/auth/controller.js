import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import AdminUser from "./model.js";
import { sendPasswordResetEmail } from "../../utils/email.js";

const hashResetToken = token => crypto.createHash("sha256").update(token).digest("hex");

const tokenFor = user => jwt.sign(
  { sub: user._id.toString(), email: user.email, role: user.role },
  process.env.ACCESS_TOKEN_SECRET,
  { expiresIn: process.env.ACCESS_TOKEN_EXPIRE || "7d" },
);

const publicUser = user => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

export async function register(req, res) {
  if (req.body.secret !== process.env.ADMIN_REGISTER_SECRET) {
    return res.status(403).json({ status: false, message: "Forbidden." });
  }
  const errors = {};
  if (!req.body.name || !String(req.body.name).trim()) errors.name = "Name is required.";
  if (!req.body.email || !String(req.body.email).trim()) errors.email = "Email is required.";
  if (!req.body.password || String(req.body.password).length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }

  try {
    const password = await bcrypt.hash(req.body.password, 10);
    const user = await AdminUser.create({ name: req.body.name, email: req.body.email, password });
    return res.status(201).json({ status: true, data: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "Please fix the highlighted fields.",
        errors: { email: "Email already exists." },
      });
    }
    throw error;
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await AdminUser.findOne({ email: String(email || "").trim().toLowerCase() }).select("+password");
  if (!user || user.status !== "Active" || !(await bcrypt.compare(String(password || ""), user.password))) {
    return res.status(401).json({ status: false, message: "Invalid email or password." });
  }
  res.json({
    status: true,
    message: "Logged in successfully.",
    token: tokenFor(user),
    user: publicUser(user),
  });
}

export async function me(req, res) {
  const user = await AdminUser.findById(req.user.id);
  if (!user || user.status !== "Active") {
    return res.status(401).json({ status: false, message: "Unauthorized." });
  }
  res.json({ status: true, data: publicUser(user) });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const errors = {};
  if (!currentPassword) errors.currentPassword = "Current password is required.";
  if (!newPassword || String(newPassword).length < 8) {
    errors.newPassword = "Password must be at least 8 characters.";
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }

  const user = await AdminUser.findById(req.user.id).select("+password");
  if (!user || !(await bcrypt.compare(String(currentPassword), user.password))) {
    return res.status(401).json({ status: false, message: "Current password is incorrect." });
  }

  user.password = await bcrypt.hash(String(newPassword), 10);
  user.mustChangePassword = false;
  await user.save();

  res.json({ status: true, message: "Password updated." });
}




export async function forgotPassword(req, res) {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const user = email ? await AdminUser.findOne({ email, status: "Active" }) : null;

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordTokenHash = hashResetToken(token);
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    try {
      await sendPasswordResetEmail(user.email, token);
    } catch (error) {
      console.error("Password reset email failed:", error.message);
    }
  }

  res.json({ status: true, message: "If that email belongs to an active admin account, reset instructions have been sent." });
}




export async function resetPassword(req, res) {
  const { token, newPassword } = req.body;
  const errors = {};
  if (!token) errors.token = "Reset token is required.";
  if (!newPassword || String(newPassword).length < 8) {
    errors.newPassword = "Password must be at least 8 characters.";
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }

  const user = await AdminUser.findOne({
    resetPasswordTokenHash: hashResetToken(String(token)),
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select("+password");

  if (!user) {
    return res.status(400).json({ status: false, message: "This reset link is invalid or has expired." });
  }

  user.password = await bcrypt.hash(String(newPassword), 10);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  user.mustChangePassword = false;
  await user.save();

  res.json({ status: true, message: "Password reset. You can sign in now." });
}
