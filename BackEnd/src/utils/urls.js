function firstOrigin(value) {
  return String(value || "")
    .split(",")
    .map(part => part.trim().replace(/\/+$/, ""))
    .find(Boolean) || "";
}

function isLocal(origin) {
  return /localhost|127\.0\.0\.1/i.test(origin);
}

export function publicApiOrigin() {
  const explicit = firstOrigin(process.env.API_URL || process.env.API_BASE);
  if (explicit) return explicit;

  const site = firstOrigin(process.env.SITE_URL);
  if (site && !isLocal(site)) return "https://aaujar-api.onrender.com";

  return `http://localhost:${process.env.PORT || 3001}`;
}

export function publicClientOrigin() {
  return (
    firstOrigin(process.env.SITE_URL) ||
    firstOrigin(process.env.CLIENT_URL) ||
    "http://localhost:8443"
  );
}
