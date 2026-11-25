import jwt from "jsonwebtoken";
import AdminUser from "../admin/auth/model.js";
import { ACCESS_COOKIE_NAME, readCookie } from "../utils/cookies.js";

export async function protect(req, res, next) {
  const header = req.get("Authorization") || "";
  const headerToken = header.startsWith("Bearer ") ? header.slice(7) : "";
  const token = headerToken || readCookie(req, ACCESS_COOKIE_NAME);
  if (!token) return res.status(401).json({ status: false, message: "Unauthorized." });

  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await AdminUser.findById(payload.sub);
    if (!user || user.status !== "Active") {
      return res.status(401).json({ status: false, message: "Unauthorized." });
    }
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch {
    res.status(401).json({ status: false, message: "Unauthorized." });
  }
}



export function requireAdmin(req, res, next) {
  if (req.user?.role !== "Admin") {
    return res.status(403).json({
      status: false,
      message: "Only administrators can manage team accounts.",
    });
  }
  next();
}
