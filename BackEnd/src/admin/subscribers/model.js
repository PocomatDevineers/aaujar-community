import mongoose from "mongoose";

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true },
  subscribedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["Active", "Unsubscribed"], default: "Active" },
}, { timestamps: true });

subscriberSchema.index({ email: 1 }, { unique: true });

export default mongoose.model("Subscriber", subscriberSchema);
