import mongoose from "mongoose";

const studentWorkSchema = new mongoose.Schema({
  slug: { type: String, required: true, trim: true, lowercase: true },
  num: { type: String, trim: true },
  title: { type: String, required: true, trim: true },
  student: { type: String, trim: true },
  course: { type: String, trim: true },
  category: { type: String, trim: true },
  image: { type: String, trim: true },
  heroImage: { type: String, trim: true },
  concept: { type: String, trim: true },
  inspiration: { type: String, trim: true },
  images: { type: [String], default: [] },
}, { timestamps: true });

studentWorkSchema.index({ slug: 1 }, { unique: true });

export default mongoose.model("StudentWork", studentWorkSchema);
