import mongoose from "mongoose";
import { normalizeText } from "../utils/text.js";

const courseSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
      index: true
    },
    courseName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    normalizedName: {
      type: String,
      index: true,
      select: false,
      default() {
        return normalizeText(this.courseName || "");
      }
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    tuition: {
      type: Number,
      required: true,
      min: 0
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200
    },
    status: {
      type: Boolean,
      required: true,
      default: true,
      index: true
    },
    category: {
      type: String,
      default: "Khác",
      trim: true
    },
    level: {
      type: String,
      default: "Cơ bản",
      trim: true
    },
    schedule: {
      type: String,
      default: "Đang cập nhật",
      trim: true
    },
    startDate: {
      type: String,
      default: "",
      trim: true
    },
    syllabus: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.normalizedName;
        return ret;
      }
    }
  }
);

courseSchema.pre("validate", function syncNormalizedName() {
  if (this.courseName) {
    this.normalizedName = normalizeText(this.courseName);
  }
});

export const Course =
  mongoose.models.Course || mongoose.model("Course", courseSchema);
