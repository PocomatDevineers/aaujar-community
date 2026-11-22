import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_DB_URI;
  if (!uri) {
    throw new Error("MONGO_DB_URI is required");
  }
  await mongoose.connect(uri);
}
