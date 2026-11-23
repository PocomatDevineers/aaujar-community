import mongoose from "mongoose";

const productInquirySchema = new mongoose.Schema({
  source: {
    type: String,
    enum: ["shop", "contact", "admission"],
    default: "shop",
  },
  productId: { type: String, trim: true },
  productName: { type: String, required: true, trim: true },
  size: { type: String, trim: true },
  customerName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  quantity: { type: Number, default: 1, min: 1 },
  message: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  tokenJti: { type: String, index: true, sparse: true },
  status: {
    type: String,
    enum: ["New", "Reviewed", "Completed", "Cancelled"],
    default: "New",
  },
}, { timestamps: true });

export default mongoose.model("ProductInquiry", productInquirySchema);
