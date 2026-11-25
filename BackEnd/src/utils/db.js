import mongoose, { trusted } from "mongoose";

export async function connectDB() {
  try {
    const uri = process.env.MONGO_DB_URI;
  if (!uri) {
    throw new Error("MONGO_DB_URI is required");
  }

  console.log("database connected successfully")
  
  await mongoose.connect(uri);
  } catch (error) {
    console.log(error)
  }
}
