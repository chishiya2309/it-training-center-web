import { Course } from "../models/Course.js";
import { getNextSequence } from "../models/Counter.js";
import {
  escapeRegex,
  normalizeText,
  parsePositiveIntId,
  parseStatusFilter,
  validateCoursePayload
} from "../utils/text.js";

const VALID_SORTS = new Set([
  "tuition_asc",
  "tuition_desc",
  "duration_asc",
  "duration_desc",
  "cost_per_hour_asc"
]);

function applySort(list, sortKey) {
  if (!sortKey || !VALID_SORTS.has(sortKey)) {
    return list;
  }

  const copy = [...list];
  switch (sortKey) {
    case "tuition_asc":
      return copy.sort((a, b) => a.tuition - b.tuition);
    case "tuition_desc":
      return copy.sort((a, b) => b.tuition - a.tuition);
    case "duration_asc":
      return copy.sort((a, b) => a.duration - b.duration);
    case "duration_desc":
      return copy.sort((a, b) => b.duration - a.duration);
    case "cost_per_hour_asc":
      return copy.sort((a, b) => a.tuition / a.duration - b.tuition / b.duration);
    default:
      return copy;
  }
}

/**
 * GET /api/courses
 * Supports optional filtering: ?status=true|false, ?openOnly=true, ?category=..., ?sort=...
 */
export async function getAllCourses(req, res, next) {
  try {
    const statusFilter = parseStatusFilter(req.query);
    if (!statusFilter.valid) {
      return res.status(400).json({
        success: false,
        message: statusFilter.message
      });
    }

    const { category, sort } = req.query;
    if (
      sort !== undefined &&
      String(sort).trim() !== "" &&
      !VALID_SORTS.has(String(sort).trim())
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Tham số "sort" không hợp lệ. Các giá trị hỗ trợ: tuition_asc, tuition_desc, duration_asc, duration_desc, cost_per_hour_asc.'
      });
    }

    const filter = {};
    if (statusFilter.value !== undefined) {
      filter.status = statusFilter.value;
    }

    const docs = await Course.find(filter).sort({ id: 1 });
    let result = docs.map((doc) => doc.toJSON());

    if (category !== undefined && String(category).trim() !== "") {
      const normalizedCategory = normalizeText(String(category));
      result = result.filter(
        (course) => normalizeText(course.category) === normalizedCategory
      );
    }

    result = applySort(result, sort ? String(sort).trim() : undefined);

    return res.status(200).json({
      success: true,
      total: result.length,
      data: result
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/courses/search?name=React
 * Case-insensitive and Vietnamese diacritic-insensitive search in MongoDB.
 */
export async function searchCourses(req, res, next) {
  try {
    const rawName = req.query.name;

    if (rawName === undefined || normalizeText(String(rawName)) === "") {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập từ khóa tìm kiếm hợp lệ qua tham số truy vấn "?name=..."',
        total: 0,
        data: []
      });
    }

    const trimmed = String(rawName).trim();
    if (trimmed.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Từ khóa tìm kiếm quá dài (tối đa 100 ký tự).",
        total: 0,
        data: []
      });
    }

    const statusFilter = parseStatusFilter(req.query);
    if (!statusFilter.valid) {
      return res.status(400).json({
        success: false,
        message: statusFilter.message,
        total: 0,
        data: []
      });
    }

    const normalizedQuery = normalizeText(trimmed);
    const safePattern = escapeRegex(normalizedQuery);

    const mongoFilter = {
      normalizedName: { $regex: safePattern, $options: "i" }
    };

    if (statusFilter.value !== undefined) {
      mongoFilter.status = statusFilter.value;
    }

    const docs = await Course.find(mongoFilter).sort({ id: 1 });
    const matched = docs.map((doc) => doc.toJSON());

    return res.status(200).json({
      success: true,
      query: trimmed,
      total: matched.length,
      message:
        matched.length > 0
          ? `Tìm thấy ${matched.length} khóa học phù hợp với "${trimmed}".`
          : `Không tìm thấy khóa học nào phù hợp với từ khóa "${trimmed}".`,
      data: matched
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/courses/:id
 */
export async function getCourseById(req, res, next) {
  try {
    const parsedId = parsePositiveIntId(req.params.id);

    if (parsedId === null) {
      return res.status(400).json({
        success: false,
        message: `Mã khóa học "${req.params.id}" không hợp lệ. Mã khóa học phải là số nguyên dương.`
      });
    }

    const course = await Course.findOne({ id: parsedId });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã ID: ${parsedId}.`
      });
    }

    return res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/courses
 * Creates a new course in MongoDB with atomic auto-increment numeric id.
 */
export async function createCourse(req, res, next) {
  try {
    const validation = validateCoursePayload(req.body, { partial: false });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    const nextId = await getNextSequence("courseId");
    const created = await Course.create({
      id: nextId,
      ...validation.data
    });

    return res.status(201).json({
      success: true,
      message: "Thêm khóa học mới thành công.",
      data: created
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/courses/:id
 * Updates an existing course by numeric id.
 */
export async function updateCourse(req, res, next) {
  try {
    const parsedId = parsePositiveIntId(req.params.id);
    if (parsedId === null) {
      return res.status(400).json({
        success: false,
        message: `Mã khóa học "${req.params.id}" không hợp lệ. Mã khóa học phải là số nguyên dương.`
      });
    }

    const validation = validateCoursePayload(req.body, { partial: true });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.errors[0],
        errors: validation.errors
      });
    }

    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Không có trường dữ liệu nào để cập nhật."
      });
    }

    const course = await Course.findOne({ id: parsedId });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã ID: ${parsedId}.`
      });
    }

    Object.assign(course, validation.data);
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Cập nhật khóa học thành công.",
      data: course
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/courses/:id
 * Deletes a course by numeric id.
 */
export async function deleteCourse(req, res, next) {
  try {
    const parsedId = parsePositiveIntId(req.params.id);
    if (parsedId === null) {
      return res.status(400).json({
        success: false,
        message: `Mã khóa học "${req.params.id}" không hợp lệ. Mã khóa học phải là số nguyên dương.`
      });
    }

    const deleted = await Course.findOneAndDelete({ id: parsedId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã ID: ${parsedId}.`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Đã xóa khóa học "${deleted.courseName}" (ID: ${parsedId}).`,
      data: deleted
    });
  } catch (err) {
    return next(err);
  }
}
