import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import AdminUser from "./model.js";
import { sendPasswordResetEmail } from "../../utils/email.js";
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  cookieOptions,
  readCookie,
} from "../../utils/cookies.js";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = token =>
  crypto.createHash("sha256").update(token).digest("hex");
const hashResetToken = hashToken;

const accessTokenFor = user =>
  jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRE || "15m" },
  );

const refreshTokenFor = user =>
  jwt.sign(
    {
      sub: user._id.toString(),
      type: "refresh",
      jti: crypto.randomUUID(),
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || "7d" },
  );

function tokenExpiry(token) {
  const payload = jwt.decode(token);
  return payload?.exp
    ? new Date(payload.exp * 1000)
    : new Date(Date.now() + WEEK_MS);
}

function setSessionCookies(res, accessToken, refreshToken, csrfToken) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...cookieOptions("/"),
    maxAge: Math.max(0, tokenExpiry(accessToken).getTime() - Date.now()),
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions("/api/auth"),
    maxAge: WEEK_MS,
  });
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...cookieOptions("/", false),
    maxAge: WEEK_MS,
  });
}

function clearSessionCookies(res) {
  res.clearCookie(ACCESS_COOKIE_NAME, cookieOptions("/"));
  res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions("/api/auth"));
  res.clearCookie(CSRF_COOKIE_NAME, cookieOptions("/", false));
}

function readRefreshCookie(req) {
  return readCookie(req, REFRESH_COOKIE_NAME);
}

async function issueSession(user, res) {
  const accessToken = accessTokenFor(user);
  const refreshToken = refreshTokenFor(user);
  const csrfToken = crypto.randomBytes(32).toString("hex");

  user.refreshTokenHash = hashToken(refreshToken);
  user.refreshTokenExpiresAt = tokenExpiry(refreshToken);
  await user.save();
  setSessionCookies(res, accessToken, refreshToken, csrfToken);
  return csrfToken;
}

async function revokeSession(userId) {
  await AdminUser.updateOne(
    { _id: userId },
    { $unset: { refreshTokenHash: "", refreshTokenExpiresAt: "" } },
  );
}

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
  if (!req.body.role || !String(req.body.role).trim()) errors.role = "role is required"
  if (!req.body.password || String(req.body.password).length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ status: false, message: "Please fix the highlighted fields.", errors });
  }

  try {
    const password = await bcrypt.hash(req.body.password, 10);
    const user = await AdminUser.create({ name: req.body.name, email: req.body.email, password, role: req.body.role });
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
  try {
    const { email, password } = req.body;
    const user = await AdminUser.findOne({ email: String(email || "").trim().toLowerCase() }).select("+password");
    console.log(user);
    if (!user || user.status !== "Active" || !(await bcrypt.compare(String(password || ""), user.password))) {
      return res.status(401).json({ status: false, message: "Invalid email or password." });
    }

    const csrfToken = await issueSession(user, res);
    res.json({
      status: true,
      message: "Logged in successfully.",
      user: publicUser(user),
      csrfToken,
    });
  } catch (error) {
    console.log(error);
  }
}

export async function refresh(req, res) {
  const token = readRefreshCookie(req);
  if (!token) {
    return res.status(401).json({ status: false, message: "Session expired." });
  }

  try {
    const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    if (payload.type !== "refresh") throw new Error("Invalid refresh token.");

    const user = await AdminUser.findById(payload.sub).select(
      "+refreshTokenHash +refreshTokenExpiresAt",
    );
    const expired =
      !user?.refreshTokenExpiresAt || user.refreshTokenExpiresAt.getTime() <= Date.now();

    if (
      !user ||
      user.status !== "Active" ||
      !user.refreshTokenHash ||
      user.refreshTokenHash !== hashToken(token) ||
      expired
    ) {
      clearSessionCookies(res);
      return res.status(401).json({ status: false, message: "Session expired." });
    }

    const csrfToken = await issueSession(user, res);
    return res.json({
      status: true,
      user: publicUser(user),
      csrfToken,
    });
  } catch {
    clearSessionCookies(res);
    return res.status(401).json({ status: false, message: "Session expired." });
  }
}

export async function logout(req, res) {
  const token = readRefreshCookie(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
      if (payload.type === "refresh") await revokeSession(payload.sub);
    } catch { }
  }

  clearSessionCookies(res);
  res.json({ status: true, message: "Logged out." });
}

export async function me(req, res) {
  const user = await AdminUser.findById(req.user.id);
  if (!user || user.status !== "Active") {
    return res.status(401).json({ status: false, message: "Unauthorized." });
  }
  return res.json({ status: true, data: publicUser(user) });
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
  await revokeSession(user._id);
  clearSessionCookies(res);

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
  await revokeSession(user._id);
  clearSessionCookies(res);

  res.json({ status: true, message: "Password reset. You can sign in now." });
}
