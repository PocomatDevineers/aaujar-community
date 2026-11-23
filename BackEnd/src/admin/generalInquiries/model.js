import mongoose from "mongoose";

const generalInquirySchema = new mongoose.Schema({
  source: {
    type: String,
    enum: ["shop", "contact", "admission"],
    default: "contact",
  },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  subject: { type: String, trim: true },
  course: { type: String, trim: true },
  educationalBackground: { type: String, trim: true },
  portfolio: { type: String, trim: true },
  motivation: { type: String, trim: true },
  message: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  tokenJti: { type: String, index: true, sparse: true },
  status: {
    type: String,
    enum: ["New", "Reviewed", "Completed", "Cancelled"],
    default: "New",
  },
}, { timestamps: true });

export default mongoose.model("GeneralInquiry", generalInquirySchema);
