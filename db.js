// db.js
// Handles MongoDB connection setup using Mongoose, reading credentials
// from atlas-credentials.env (same pattern as the original seeding script).

import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./atlas-credentials.env" });

const { MONGODB_URI, MONGO_DB } = process.env;

if (!MONGODB_URI) {
  throw new Error(
    "Missing MONGODB_URI. Make sure atlas-credentials.env defines MONGODB_URI."
  );
}

const DB_NAME = MONGO_DB || "astrobharat";

const MONGO_URI = `${MONGODB_URI}/${DB_NAME}?retryWrites=true&w=majority`;

let isConnected = false;

export async function connectDB() {
  if (isConnected) return mongoose.connection;

  try {
    await mongoose.connect(MONGO_URI, {
      dbName: DB_NAME,
    });
    isConnected = true;
    console.log(`Connected to MongoDB: ${DB_NAME}`);
    return mongoose.connection;
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
}

export async function disconnectDB() {
  if (!isConnected) return;
  await mongoose.disconnect();
  isConnected = false;
  console.log("MongoDB connection closed.");
}

export default mongoose;
