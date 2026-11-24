import mongoose from "mongoose";

const strings = () => ({ type: [String], default: [] });

const courseSchema = new mongoose.Schema({
  slug: { type: String, required: true, trim: true, lowercase: true },
  num: { type: String, default: "", trim: true },
  title: { type: String, required: true, trim: true },
  tagline: { type: String, default: "", trim: true },
  image: { type: String, default: "", trim: true },
  heroImage: { type: String, default: "", trim: true },
  duration: { type: String, default: "", trim: true },
  description: { type: String, default: "", trim: true },
  overview: { type: String, default: "", trim: true },
  learn: strings(),
  curriculum: strings(),
  projects: strings(),
  skills: strings(),
  careers: strings(),
  requirements: { type: String, default: "", trim: true },
  outcomes: { type: String, default: "", trim: true },
  admission: { type: String, default: "", trim: true },
  images: strings(),
  order: { type: Number, default: 0 },
}, { timestamps: true });

courseSchema.index({ slug: 1 }, { unique: true });

export default mongoose.model("Course", courseSchema);
