import mongoose from "mongoose";

const galleryItemSchema = new mongoose.Schema({
  src: { type: String, required: true, trim: true },
  cat: { type: String, required: true, trim: true, uppercase: true },
  title: { type: String, required: true, trim: true },
  w: { type: Number, default: 1, min: 1, max: 4 },
  h: { type: Number, default: 1, min: 1, max: 4 },
  productId: { type: String, trim: true },
  order: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("GalleryItem", galleryItemSchema);
