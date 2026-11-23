import mongoose from "mongoose";

const contentEventSchema = new mongoose.Schema({
  type: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  sentAt: { type: Date, default: null },
}, { timestamps: true });

contentEventSchema.index({ sentAt: 1, createdAt: 1 });

export default mongoose.model("ContentEvent", contentEventSchema);
