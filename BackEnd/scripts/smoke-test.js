import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import "../src/utils/env.js";
import ProductInquiry from "../src/admin/productInquiries/model.js";
import GeneralInquiry from "../src/admin/generalInquiries/model.js";
import Subscriber from "../src/admin/subscribers/model.js";
import { emailConfigured } from "../src/utils/email.js";

const base = (process.env.SMOKE_API_URL || process.env.API_URL || "http://localhost:3001").replace(/\/$/, "");
const deep = process.argv.includes("--deep");
const stamp = Date.now();
const results = [];
const hash = token => crypto.createHash("sha256").update(token).digest("hex");

function check(name, ok, detail = "") {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
}

async function request(path, options = {}) {
  return fetch(`${base}${path}`, { redirect: "manual", ...options });
}

async function jsonGet(path) {
  const response = await request(path);
  return { response, body: await response.json() };
}

async function post(path, body, token) {
  return request(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

async function waitForHealth() {
  for (let i = 0; i < 20; i += 1) {
    try {
      const response = await request("/api/health");
      if (response.ok) return true;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  return false;
}

async function checkPublicReads() {
  for (const path of [
    "/api/products",
    "/api/categories",
    "/api/gallery",
    "/api/student-works",
    "/api/settings",
  ]) {
    const { response, body } = await jsonGet(path);
    check(`GET ${path}`, response.status === 200 && body.status === true, `status=${response.status}`);
  }

  const missing = await request("/api/student-works/no-such-work");
  check("GET unknown student work returns 404", missing.status === 404, `status=${missing.status}`);
}

async function checkValidationAndAuth() {
  const product = await post("/api/inquiries/product", {
    productName: "",
    customerName: "",
    email: `smoke-invalid-product-${stamp}@example.com`,
  });
  check("invalid product inquiry returns 400", product.status === 400, `status=${product.status}`);

  const general = await post("/api/inquiries/general", {
    name: "",
    email: `smoke-invalid-general-${stamp}@example.com`,
  });
  check("invalid general inquiry returns 400", general.status === 400, `status=${general.status}`);

  const subscriber = await post("/api/subscribers", { email: "" });
  check("invalid subscriber returns 400", subscriber.status === 400, `status=${subscriber.status}`);

  const inquiryConfirm = await request("/api/inquiries/confirm?token=bogus");
  check(
    "bad inquiry confirmation redirects",
    inquiryConfirm.status === 302 && inquiryConfirm.headers.get("location")?.includes("inquiry=invalid"),
    inquiryConfirm.headers.get("location") || "",
  );

  const subscriptionConfirm = await request("/api/subscribers/confirm?token=bogus");
  check(
    "bad subscription confirmation redirects",
    subscriptionConfirm.status === 302 && subscriptionConfirm.headers.get("location")?.includes("subscription=link-invalid"),
    subscriptionConfirm.headers.get("location") || "",
  );

  const unsubscribe = await request("/api/subscribers/unsubscribe?token=bogus");
  check(
    "bad unsubscribe redirects",
    unsubscribe.status === 302 && unsubscribe.headers.get("location")?.includes("subscription=link-invalid"),
    unsubscribe.headers.get("location") || "",
  );

  const protectedRead = await request("/admin/products");
  check("admin route requires token", protectedRead.status === 401, `status=${protectedRead.status}`);

  if (process.env.SMOKE_ADMIN_EMAIL && process.env.SMOKE_ADMIN_PASSWORD) {
    const login = await post("/api/auth/login", {
      email: process.env.SMOKE_ADMIN_EMAIL,
      password: process.env.SMOKE_ADMIN_PASSWORD,
    });
    const loginBody = await login.json();
    check("admin login with test credentials", login.status === 200 && Boolean(loginBody.token), `status=${login.status}`);
    if (loginBody.token) {
      const adminRead = await request("/admin/products", {
        headers: { Authorization: `Bearer ${loginBody.token}` },
      });
      check("authenticated admin read", adminRead.status === 200, `status=${adminRead.status}`);
    }
  }
}

async function checkOptInFlows() {
  if (!process.env.MONGO_DB_URI || !process.env.ACCESS_TOKEN_SECRET) {
    check("deep opt-in checks need MONGO_DB_URI and ACCESS_TOKEN_SECRET", false);
    return;
  }

  const recipient = emailConfigured()
    ? process.env.OWNER_EMAIL || process.env.EMAIL_FROM || process.env.MAIL_FROM
    : `smoke-subscriber-${stamp}@example.com`;
  if (!recipient) {
    check("deep opt-in checks need OWNER_EMAIL when email is configured", false);
    return;
  }

  await mongoose.connect(process.env.MONGO_DB_URI);
  try {
    const productEmail = `smoke-product-${stamp}@example.com`;
    const productBody = {
      productId: "smoke-product-id",
      productName: "Smoke Test Product",
      size: "M",
      customerName: "Smoke Tester",
      email: productEmail,
      phone: "9800000000",
      quantity: 2,
      message: "smoke test",
      source: "shop",
    };
    const productResponse = await post("/api/inquiries/product", productBody);
    const productJson = await productResponse.json();
    check(
      "product inquiry requests confirmation",
      productResponse.status === 200 && productJson.result === "confirmation_sent",
      `status=${productResponse.status}`,
    );
    check("product inquiry not saved before confirmation", (await ProductInquiry.countDocuments({ email: productEmail })) === 0);

    const productToken = jwt.sign(
      {
        kind: "product",
        source: "shop",
        payload: productBody,
        jti: crypto.randomUUID(),
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "30m" },
    );
    const productConfirm = await request(`/api/inquiries/confirm?token=${encodeURIComponent(productToken)}`);
    check(
      "product confirmation redirects to shop",
      productConfirm.status === 302 && productConfirm.headers.get("location")?.includes("/shop?inquiry=confirmed"),
    );
    check("product inquiry saved after confirmation", Boolean(await ProductInquiry.findOne({ email: productEmail })));

    const productReplay = await request(`/api/inquiries/confirm?token=${encodeURIComponent(productToken)}`);
    check(
      "product confirmation cannot be replayed",
      productReplay.status === 302 && productReplay.headers.get("location")?.includes("inquiry=invalid"),
    );
    await ProductInquiry.deleteMany({ email: productEmail });

    const generalEmail = `smoke-general-${stamp}@example.com`;
    const generalBody = {
      name: "Smoke Tester",
      email: generalEmail,
      phone: "9800000001",
      subject: "Admission",
      course: "Fashion Design",
      educationalBackground: "SEE",
      portfolio: "none",
      motivation: "smoke test",
      message: "smoke test",
      source: "admission",
    };
    const generalResponse = await post("/api/inquiries/general", generalBody);
    const generalJson = await generalResponse.json();
    check(
      "general inquiry requests confirmation",
      generalResponse.status === 200 && generalJson.result === "confirmation_sent",
      `status=${generalResponse.status}`,
    );
    check("general inquiry not saved before confirmation", (await GeneralInquiry.countDocuments({ email: generalEmail })) === 0);

    const generalToken = jwt.sign(
      { kind: "general", source: "admission", payload: generalBody, jti: crypto.randomUUID() },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "30m" },
    );
    const generalConfirm = await request(`/api/inquiries/confirm?token=${encodeURIComponent(generalToken)}`);
    check(
      "general confirmation redirects to admission",
      generalConfirm.status === 302 && generalConfirm.headers.get("location")?.includes("/admission?inquiry=confirmed"),
    );
    check("general inquiry saved after confirmation", Boolean(await GeneralInquiry.findOne({ email: generalEmail })));
    await GeneralInquiry.deleteMany({ email: generalEmail });

    const subscriberEmail = recipient;
    const existing = await Subscriber.findOne({ email: subscriberEmail });
    const previous = existing?.toObject();
    if (existing) {
      await Subscriber.updateOne(
        { email: subscriberEmail },
        { status: "Pending", confirmTokenHash: undefined, confirmExpiresAt: undefined, unsubscribeTokenHash: undefined },
      );
    }
    const subscribeResponse = await post("/api/subscribers", { email: subscriberEmail });
    const subscribeJson = await subscribeResponse.json();
    check(
      "subscription requests confirmation",
      subscribeResponse.status === 200 && subscribeJson.result === "confirmation_sent",
      `status=${subscribeResponse.status}`,
    );
    check("subscriber starts pending", (await Subscriber.findOne({ email: subscriberEmail }))?.status === "Pending");

    const confirmToken = `smoke-confirm-${stamp}`;
    const unsubscribeToken = `smoke-unsubscribe-${stamp}`;
    await Subscriber.updateOne(
      { email: subscriberEmail },
      {
        confirmTokenHash: hash(confirmToken),
        confirmExpiresAt: new Date(Date.now() + 60000),
        unsubscribeTokenHash: hash(unsubscribeToken),
      },
    );
    const subscriberConfirm = await request(`/api/subscribers/confirm?token=${confirmToken}`);
    check(
      "subscription confirmation redirects home",
      subscriberConfirm.status === 302 && subscriberConfirm.headers.get("location")?.includes("subscription=confirmed"),
    );
    check("subscriber becomes active", (await Subscriber.findOne({ email: subscriberEmail }))?.status === "Active");

    const unsubscribeResponse = await request(`/api/subscribers/unsubscribe?token=${unsubscribeToken}`);
    check(
      "unsubscribe redirects home",
      unsubscribeResponse.status === 302 && unsubscribeResponse.headers.get("location")?.includes("subscription=unsubscribed"),
    );
    check("subscriber becomes unsubscribed", (await Subscriber.findOne({ email: subscriberEmail }))?.status === "Unsubscribed");

    if (previous) {
      await Subscriber.replaceOne({ email: subscriberEmail }, previous, { upsert: true });
    } else {
      await Subscriber.deleteOne({ email: subscriberEmail });
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (!(await waitForHealth())) {
  console.error(`API not reachable at ${base}`);
  process.exit(1);
}

try {
  await checkPublicReads();
  await checkValidationAndAuth();
  if (deep) await checkOptInFlows();
} catch (error) {
  console.error("Smoke test failed:", error.message);
  process.exitCode = 1;
}

const failed = results.filter(result => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) process.exitCode = 1;
