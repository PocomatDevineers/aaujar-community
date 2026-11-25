export const ACCESS_COOKIE_NAME = "aaujar_access_token";
export const REFRESH_COOKIE_NAME = "aaujar_refresh_token";
export const CSRF_COOKIE_NAME = "aaujar_csrf_token";

export function isSecureCookieEnvironment() {
  return (
    process.env.NODE_ENV === "production" ||
    /^https:\/\//.test(process.env.SITE_URL || "")
  );
}

export function cookieOptions(path = "/", httpOnly = true) {
  const production = isSecureCookieEnvironment();
  return {
    httpOnly,
    secure: production,
    sameSite: production ? "none" : "lax",
    path,
  };
}

export function readCookie(req, name) {
  const raw = req.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [cookieName, ...value] = part.trim().split("=");
    if (cookieName === name) return decodeURIComponent(value.join("="));
  }
  return "";
}
