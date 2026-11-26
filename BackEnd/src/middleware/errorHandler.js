export function errorHandler(error, _req, res, _next) {
  console.error(error.message || error);
  if (res.headersSent) return;

  const forbidden = error?.message === "Origin not allowed by CORS";
  const badRequest = error?.code === "LIMIT_FILE_SIZE" || error?.message === "Only image files are allowed.";
  const status = forbidden ? 403 : badRequest ? 400 : 500;
  const message = forbidden
    ? "Origin not allowed by CORS."
    : error?.code === "LIMIT_FILE_SIZE"
      ? "Images must be 8 MB or smaller."
      : badRequest
        ? error.message
        : "Something went wrong.";

  res.status(status).json({ status: false, message });
}
