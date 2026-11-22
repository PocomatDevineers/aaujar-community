import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { appendFile } from "node:fs/promises";
import { connectDB } from "../../utils/db.js";
import AdminUser from "./model.js";

dotenv.config();
await connectDB();

const legacy = await mongoose.connection.db.collection("staffs").find({}).toArray();
const credentials = [];
let created = 0;

for (const member of legacy) {
  const email = String(member.email || "").trim().toLowerCase();
  if (!email) continue;

  const exists = await AdminUser.findOne({ $or: [{ email }, { legacyStaffId: String(member._id) }] });
  if (exists) continue;

  const temporaryPassword = randomBytes(9).toString("base64url");
  const password = await bcrypt.hash(temporaryPassword, 10);
  await AdminUser.create({
    name: String(member.name || ""),
    email,
    phone: String(member.phone || ""),
    jobTitle: String(member.jobTitle || ""),
    avatar: String(member.avatar || ""),
    role: member.role === "Admin" ? "Admin" : "Staff",
    status: member.status === "Inactive" ? "Inactive" : "Active",
    password,
    mustChangePassword: true,
    legacyStaffId: String(member._id),
  });
  credentials.push(`${email}\t${temporaryPassword}`);
  created += 1;
}

if (credentials.length) {
  await appendFile(".seed-credentials.txt", `${credentials.join("\n")}\n`);
}

console.log(`Migrated ${created} legacy staff record(s).`);
await mongoose.disconnect();
