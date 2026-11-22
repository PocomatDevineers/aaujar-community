import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../../utils/db.js";
import AdminUser from "./model.js";

dotenv.config();

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in BackEnd/.env first.");
  process.exit(1);
}

await connectDB();

const hashed = await bcrypt.hash(password, 10);
await AdminUser.findOneAndUpdate(
  { email: email.trim().toLowerCase() },
  {
    $set: {
      name: process.env.ADMIN_NAME || "Ajita",
      password: hashed,
      phone: process.env.ADMIN_PHONE || "",
      jobTitle: process.env.ADMIN_JOB_TITLE || "Founder & Creative Director",
      avatar: "",
      role: "Admin",
      status: "Active",
      mustChangePassword: false,
    },
  },
  { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true },
);

console.log(`Admin ready: ${email.trim().toLowerCase()}`);
await mongoose.disconnect();
