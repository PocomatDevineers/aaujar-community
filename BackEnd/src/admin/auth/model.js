import mongoose from "mongoose";

const adminUserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, trim: true },
  jobTitle: { type: String, trim: true },
  avatar: { type: String, trim: true },
  role: { type: String, enum: ["Admin", "Staff"], default: "Staff" },
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  mustChangePassword: { type: Boolean, default: false },
  resetPasswordTokenHash: { type: String },
  resetPasswordExpiresAt: { type: Date },
  refreshTokenHash: { type: String, select: false },
  refreshTokenExpiresAt: { type: Date, select: false },
  legacyStaffId: { type: String },
}, { timestamps: true });

adminUserSchema.index({ email: 1 }, { unique: true });

export default mongoose.model("AdminUser", adminUserSchema);
