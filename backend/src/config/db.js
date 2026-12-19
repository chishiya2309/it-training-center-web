import mongoose from "mongoose";
import { Center } from "../models/Center.js";
import { Course } from "../models/Course.js";
import { Counter } from "../models/Counter.js";
import { centerInfo } from "../data/center.js";
import { courses as seedCourses } from "../data/courses.js";

/**
 * Connect to MongoDB Atlas (or any MongoDB URI).
 */
export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri || !uri.trim()) {
    throw new Error(
      "Thiếu biến môi trường MONGODB_URI. Hãy tạo file backend/.env (xem mẫu backend/.env.example) và dán chuỗi kết nối MongoDB Atlas của bạn."
    );
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(uri.trim(), {
    serverSelectionTimeoutMS: 10000
  });

  console.log(`[MongoDB] Đã kết nối thành công tới database: ${mongoose.connection.name}`);
}

/**
 * Seeds initial center info and courses if collections are empty.
 * Safe to call on every server startup (idempotent).
 */
export async function seedDatabaseIfEmpty() {
  const centerCount = await Center.countDocuments();
  if (centerCount === 0) {
    await Center.create(centerInfo);
    console.log("[MongoDB] Đã tự động khởi tạo dữ liệu trung tâm mẫu.");
  }

  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany(seedCourses);
    const maxId = seedCourses.reduce((max, item) => Math.max(max, item.id), 0);
    await Counter.findOneAndUpdate(
      { _id: "courseId" },
      { $set: { seq: maxId } },
      { upsert: true }
    );
    console.log(`[MongoDB] Đã tự động khởi tạo ${seedCourses.length} khóa học mẫu.`);
  } else {
    // Ensure counter is synced at least to the current max course id
    const latestCourse = await Course.findOne().sort({ id: -1 }).select("id").lean();
    if (latestCourse) {
      await Counter.findOneAndUpdate(
        { _id: "courseId" },
        { $max: { seq: latestCourse.id } },
        { upsert: true }
      );
    }
  }
}

export function getDatabaseStatus() {
  const stateMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };
  return stateMap[mongoose.connection.readyState] || "unknown";
}
