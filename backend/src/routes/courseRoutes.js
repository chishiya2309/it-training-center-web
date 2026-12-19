import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  getAllCourses,
  getCourseById,
  searchCourses,
  updateCourse
} from "../controllers/courseController.js";

const router = Router();

// IMPORTANT: /search must be registered BEFORE /:id so "search" is not matched as :id
router.get("/search", searchCourses);
router.get("/", getAllCourses);
router.post("/", createCourse);
router.get("/:id", getCourseById);
router.put("/:id", updateCourse);
router.delete("/:id", deleteCourse);

export default router;
