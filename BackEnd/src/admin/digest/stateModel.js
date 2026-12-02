import mongoose from "mongoose";

const digestStateSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  lastSentAt: { type: Date, default: null },
  lastAttemptAt: { type: Date, default: null },
  pendingRetry: { type: Boolean, default: false },
  lockedUntil: { type: Date, default: null },
});

export default mongoose.model("DigestState", digestStateSchema);
