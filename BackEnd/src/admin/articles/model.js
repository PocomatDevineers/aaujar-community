import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema({
  heading: { type: String, default: "", trim: true },
  body: { type: String, default: "", trim: true },
}, { _id: false });

const articleSchema = new mongoose.Schema({
  slug: { type: String, required: true, trim: true, lowercase: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, default: "", trim: true, uppercase: true },
  date: { type: String, default: "", trim: true },
  image: { type: String, default: "", trim: true },
  featured: { type: Boolean, default: false },
  excerpt: { type: String, default: "", trim: true },
  readTime: { type: String, default: "", trim: true },
  sections: { type: [sectionSchema], default: [] },
  order: { type: Number, default: 0 },
}, { timestamps: true });

articleSchema.index({ slug: 1 }, { unique: true });

export default mongoose.model("Article", articleSchema);
