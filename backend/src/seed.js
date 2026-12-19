import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { Center } from "./models/Center.js";
import { Course } from "./models/Course.js";
import { Counter } from "./models/Counter.js";
import { centerInfo } from "./data/center.js";
import { courses as seedCourses } from "./data/courses.js";

async function runSeed() {
  try {
    await connectDatabase();

    await Center.deleteMany({});
    await Center.create(centerInfo);

    await Course.deleteMany({});
    await Course.insertMany(seedCourses);

    const maxId = seedCourses.reduce((max, item) => Math.max(max, item.id), 0);
    await Counter.findOneAndUpdate(
      { _id: "courseId" },
      { $set: { seq: maxId } },
      { upsert: true }
    );

    console.log(
      `[Seed] Hoàn tất nạp 1 trung tâm và ${seedCourses.length} khóa học vào MongoDB.`
    );
  } catch (err) {
    console.error("[Seed Error]", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
