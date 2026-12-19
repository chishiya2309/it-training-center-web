import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes.js";
import centerRoutes from "./routes/centerRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(
  cors({
    origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((s) => s.trim())
  })
);
app.use(express.json());

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

// Root welcome endpoint so visiting the deployed Render URL directly is helpful
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "IT Training Center Backend API (MongoDB)",
    endpoints: {
      health: "GET /health",
      center: "GET /api/center",
      courses: "GET /api/courses (optional: ?status=true|false, ?openOnly=true)",
      searchCourses: "GET /api/courses/search?name=React",
      courseDetail: "GET /api/courses/:id",
      createCourse: "POST /api/courses",
      updateCourse: "PUT /api/courses/:id",
      deleteCourse: "DELETE /api/courses/:id"
    }
  });
});

app.use("/", healthRoutes);
app.use("/api/center", centerRoutes);
app.use("/api/courses", courseRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
