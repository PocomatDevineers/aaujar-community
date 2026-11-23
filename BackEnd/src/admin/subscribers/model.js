import mongoose from "mongoose";

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true },
  subscribedAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["Pending", "Active", "Unsubscribed"],
    default: "Pending",
  },
  confirmedAt: { type: Date },
  unsubscribedAt: { type: Date },
  confirmationSentAt: { type: Date },
  confirmTokenHash: { type: String },
  confirmExpiresAt: { type: Date },
  unsubscribeTokenHash: { type: String },
}, { timestamps: true });

subscriberSchema.index({ email: 1 }, { unique: true });

export default mongoose.model("Subscriber", subscriberSchema);
