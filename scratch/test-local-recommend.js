// scratch/test-local-recommend.js
import { connectDB } from "../db.js";
import { getRecommendation } from "../queries.js";
import mongoose from "mongoose";

async function run() {
  await connectDB();
  const payload = {
    experience: "beginner",
    goal: "side_income",
    budget: "open",
    time: "limited",
    interest: "vastu"
  };

  try {
    const data = await getRecommendation(payload);
    console.log("Local Recommendation Result:\n", JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Local recommendation failed:", e);
  } finally {
    await mongoose.disconnect();
  }
}

run();
