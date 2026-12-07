import { sendManualDigest } from "./service.js";

export async function sendContentDigest(req, res) {
  try {
    const result = await sendManualDigest();

    if (!result.ok) {
      const status =
        result.code === "email_not_configured" ||
        result.code === "broadcast_not_configured"
          ? 503
          : 409;
      return res.status(status).json({
        status: false,
        message: result.message,
        result: result.code,
      });
    }

    return res.json({
      status: true,
      result: result.result,
      data: {
        sent: result.sent,
        broadcastId: result.broadcastId,
        lastSentAt: result.lastSentAt,
      },
    });
  } catch (error) {
    const detail =
      error?.data?.message ||
      error?.data?.error?.message ||
      error?.message ||
      "Unknown error";
    console.error("Manual digest failed:", detail);
    return res.status(502).json({
      status: false,
      message: `The digest could not be sent: ${detail}`,
    });
  }
}
