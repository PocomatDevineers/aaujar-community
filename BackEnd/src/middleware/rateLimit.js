import rateLimit, { ipKeyGenerator } from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip || "")}:${String(req.body?.email || "").trim().toLowerCase()}`,
  message: { status: false, message: "Too many login attempts. Please try again in 15 minutes." },
});

export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip || "")}:${String(req.body?.email || "").trim().toLowerCase()}`,
  message: { status: false, message: "Too many requests. Please try again in 15 minutes." },
});
