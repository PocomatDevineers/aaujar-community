import mongoose from "mongoose";

const settingSchema = new mongoose.Schema({
  key: { type: String, default: "settings", unique: true },
  name: { type: String, trim: true },
  tagline: { type: String, trim: true },
  email: { type: String, trim: true },
  phone: { type: String, trim: true },
  location: { type: String, trim: true },
  instagram: { type: String, trim: true },
  facebook: { type: String, trim: true },
  instagramUrl: { type: String, trim: true },
  facebookUrl: { type: String, trim: true },
  tiktokUrl: { type: String, trim: true },
  currency: { type: String, trim: true },
  logo: { type: String, trim: true },
}, { timestamps: true });

export default mongoose.model("Setting", settingSchema);
