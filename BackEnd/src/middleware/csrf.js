import { CSRF_COOKIE_NAME, readCookie } from "../utils/cookies.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const LOGIN_PATH = "/api/auth/login";

export function csrfProtection(allowedOrigins, isFigmaOrigin) {
  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) return next();
    if (req.path === LOGIN_PATH) return next();

    const origin = req.get("origin");
    if (!origin) return next();

    const allowed =
      allowedOrigins.has(origin) || (isFigmaOrigin && isFigmaOrigin(origin));
    if (!allowed) {
      return res.status(403).json({ status: false, message: "Forbidden origin." });
    }

    const cookieToken = readCookie(req, CSRF_COOKIE_NAME);
    if (!cookieToken) return next();

    const headerToken = req.get("x-csrf-token");
    if (headerToken && headerToken === cookieToken) return next();

    return res.status(403).json({ status: false, message: "Invalid CSRF token." });
  };
}
