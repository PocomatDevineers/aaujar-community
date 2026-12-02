import { runDigest } from "./service.js";

export async function sendContentDigest(req, res) {
  const secret = process.env.DIGEST_SECRET;
  if (!secret) {
    return res.status(503).json({
      status: false,
      message: "Digest secret is not configured.",
    });
  }

  if (req.get("x-digest-secret") !== secret) {
    return res.status(401).json({ status: false, message: "Unauthorized." });
  }

  const result = await runDigest({ force: true });
  if (!result.status) {
    return res.status(503).json({
      status: false,
      message: "Email provider is not configured.",
    });
  }

  return res.json(result);
}
