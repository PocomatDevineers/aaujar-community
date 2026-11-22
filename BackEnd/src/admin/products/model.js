import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: String, required: true, trim: true },
  tag: { type: String, default: "", trim: true },
  image: { type: String, default: "", trim: true },
  sizes: { type: [String], default: [] },
  description: { type: String, default: "", trim: true },
  sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
  stock: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
