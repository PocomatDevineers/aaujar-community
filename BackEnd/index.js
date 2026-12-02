import "./src/utils/env.js";
import cors from "cors";
import express from "express";
import { connectDB } from "./src/utils/db.js";
import publicRoutes from "./src/public/route.js";
import adminRoutes from "./src/admin/route.js";
import digestRoutes from "./src/admin/digest/route.js";
import { tryDigestCatchUp } from "./src/admin/digest/service.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { protect } from "./src/middleware/auth.js";
import { csrfProtection } from "./src/middleware/csrf.js";

const app = express();

app.set("trust proxy", 1);

const defaultOrigins = [
  "http://localhost:8443",
  "http://localhost:8444",
  "http://127.0.0.1:8443",
  "http://127.0.0.1:8444",
  "http://localhost:5173",
  "https://aaujarbyajita.com.np",
  "https://www.aaujarbyajita.com.np",
];
const configuredOrigins = [
  process.env.SITE_URL,
  process.env.CLIENT_URL,
  process.env.CORS_ORIGINS,
]
  .filter(Boolean)
  .flatMap((value) => value.split(","))
  .map((value) => value.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins]);

function isFigmaOrigin(origin) {
  try {
    const hostname = new URL(origin).hostname;
    return hostname === "figma.com" || hostname.endsWith(".figma.com");
  } catch {
    return false;
  }
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin) || isFigmaOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(csrfProtection(allowedOrigins, isFigmaOrigin));
app.use(express.json());

app.use("/api/digest", digestRoutes);
app.use("/api", publicRoutes);
app.use("/admin", protect, adminRoutes);
app.use(errorHandler);

const port = process.env.PORT || 3000;

async function start() {
  await connectDB();
  app.listen(port, () => {
    console.log(`API listening on ${port}`);
  });
  setTimeout(tryDigestCatchUp, 15_000);
}

start().catch((error) => {
  console.error("Failed to start API:", error.message);
  process.exit(1);
});
