import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, uppercase: true },
  type: { type: String, required: true, enum: ["PRODUCT", "GALLERY"] },
}, { timestamps: true });

categorySchema.index({ name: 1, type: 1 }, { unique: true });

export default mongoose.model("Category", categorySchema);
