/**
 * Normalize Vietnamese text for case-insensitive and diacritic-insensitive search.
 * Trims leading/trailing whitespace and collapses internal spaces.
 */
export function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Escapes special RegExp characters so MongoDB $regex queries never fail on "C++", "Node.js", etc.
 */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Strictly parses a positive integer ID string (rejects "1abc", "-1", "1.5", "0", "").
 */
export function parsePositiveIntId(rawId) {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId.trim())) {
    return null;
  }

  const parsed = Number(rawId.trim());
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

/**
 * Parses boolean-like status query parameters ("true", "false", "1", "0", "open", "closed").
 */
export function parseStatusFilter(query) {
  const { status, openOnly } = query;

  if (status !== undefined && String(status).trim() !== "") {
    const normalized = String(status).trim().toLowerCase();
    if (["true", "1", "open"].includes(normalized)) {
      return { valid: true, value: true };
    }
    if (["false", "0", "closed"].includes(normalized)) {
      return { valid: true, value: false };
    }
    return {
      valid: false,
      message:
        'Tham số "status" không hợp lệ. Chỉ chấp nhận: true, false (hoặc open, closed).'
    };
  }

  if (openOnly !== undefined && String(openOnly).trim() !== "") {
    const normalized = String(openOnly).trim().toLowerCase();
    if (["true", "1"].includes(normalized)) {
      return { valid: true, value: true };
    }
    if (["false", "0"].includes(normalized)) {
      return { valid: true, value: undefined };
    }
    return {
      valid: false,
      message: 'Tham số "openOnly" không hợp lệ. Chỉ chấp nhận: true hoặc false.'
    };
  }

  return { valid: true, value: undefined };
}

/**
 * Validates and sanitizes payload for creating/updating a course.
 */
export function validateCoursePayload(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!body || typeof body !== "object") {
    return { valid: false, errors: ["Dữ liệu gửi lên không hợp lệ."] };
  }

  if (!partial || body.courseName !== undefined) {
    const name = typeof body.courseName === "string" ? body.courseName.trim() : "";
    if (!name) {
      errors.push("Tên khóa học (courseName) là bắt buộc.");
    } else if (name.length > 160) {
      errors.push("Tên khóa học tối đa 160 ký tự.");
    } else {
      data.courseName = name;
    }
  }

  if (!partial || body.duration !== undefined) {
    const duration = Number(body.duration);
    if (!Number.isFinite(duration) || duration <= 0) {
      errors.push("Thời lượng (duration) phải là số lớn hơn 0.");
    } else {
      data.duration = Math.round(duration);
    }
  }

  if (!partial || body.tuition !== undefined) {
    const tuition = Number(body.tuition);
    if (!Number.isFinite(tuition) || tuition < 0) {
      errors.push("Học phí (tuition) phải là số lớn hơn hoặc bằng 0.");
    } else {
      data.tuition = Math.round(tuition);
    }
  }

  if (!partial || body.description !== undefined) {
    const desc = typeof body.description === "string" ? body.description.trim() : "";
    if (!desc) {
      errors.push("Mô tả khóa học (description) là bắt buộc.");
    } else if (desc.length > 1200) {
      errors.push("Mô tả khóa học tối đa 1200 ký tự.");
    } else {
      data.description = desc;
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== "boolean") {
      errors.push("Trạng thái mở lớp (status) phải là kiểu Boolean (true/false).");
    } else {
      data.status = body.status;
    }
  } else if (!partial) {
    data.status = true;
  }

  if (body.category !== undefined) {
    data.category = String(body.category).trim() || "Khác";
  }

  if (body.level !== undefined) {
    data.level = String(body.level).trim() || "Cơ bản";
  }

  if (body.schedule !== undefined) {
    data.schedule = String(body.schedule).trim() || "Đang cập nhật";
  }

  if (body.startDate !== undefined) {
    data.startDate = String(body.startDate).trim();
  }

  if (body.syllabus !== undefined) {
    if (Array.isArray(body.syllabus)) {
      data.syllabus = body.syllabus
        .map((item) => String(item).trim())
        .filter(Boolean);
    } else if (typeof body.syllabus === "string") {
      data.syllabus = body.syllabus
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
    } else {
      errors.push("Nội dung khóa học (syllabus) phải là danh sách chuỗi.");
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data };
}
