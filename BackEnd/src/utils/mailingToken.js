import jwt from "jsonwebtoken";

export function createMailingUnsubscribeToken(subscriberId) {
  return jwt.sign(
    { kind: "unsubscribe", sub: String(subscriberId) },
    process.env.ACCESS_TOKEN_SECRET,
  );
}

export function verifyMailingUnsubscribeToken(token) {
  try {
    const decoded = jwt.verify(String(token || ""), process.env.ACCESS_TOKEN_SECRET);
    if (decoded?.kind === "unsubscribe" && decoded?.sub) return decoded.sub;
    return null;
  } catch {
    return null;
  }
}
