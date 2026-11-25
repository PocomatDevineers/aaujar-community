import mongoose from 'mongoose';

export async function connectDB() {
  try {
    // Use mongoose.connect, NOT MongoClient
    await mongoose.connect(process.env.MONGO_DB_URI);
    console.log("You successfully connected to MongoDB (via Mongoose)!");
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  }
}

export async function disconnectFromMongoDB() {
  await mongoose.disconnect();
}