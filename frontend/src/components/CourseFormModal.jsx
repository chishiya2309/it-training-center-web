import { useEffect, useState } from "react";
import { X, AlertCircle } from "lucide-react";

const DEFAULT_CATEGORIES = [
  "Frontend",
  "Backend",
  "Fullstack",
  "Data",
  "Thiết kế",
  "DevOps",
  "Nền tảng",
  "Khác"
];

export function CourseFormModal({ initialCourse, submitting, serverError, onSubmit, onClose }) {
  const isEditing = Boolean(initialCourse);

  const [courseName, setCourseName] = useState(initialCourse?.courseName || "");
  const [duration, setDuration] = useState(
    initialCourse?.duration !== undefined ? String(initialCourse.duration) : "40"
  );
  const [tuition, setTuition] = useState(
    initialCourse?.tuition !== undefined ? String(initialCourse.tuition) : "3500000"
  );
  const [description, setDescription] = useState(initialCourse?.description || "");
  const [status, setStatus] = useState(
    initialCourse?.status !== undefined ? Boolean(initialCourse.status) : true
  );
  const [category, setCategory] = useState(initialCourse?.category || "Frontend");
  const [level, setLevel] = useState(initialCourse?.level || "Cơ bản");
  const [schedule, setSchedule] = useState(
    initialCourse?.schedule || "Thứ 2 – 4 – 6 (19:00 – 21:00)"
  );
  const [startDate, setStartDate] = useState(initialCourse?.startDate || "");
  const [syllabusText, setSyllabusText] = useState(
    Array.isArray(initialCourse?.syllabus) ? initialCourse.syllabus.join("\n") : ""
  );
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, submitting]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setLocalError("");

    const trimmedName = courseName.trim();
    const trimmedDesc = description.trim();
    const numDuration = Number(duration);
    const numTuition = Number(tuition);

    if (!trimmedName) {
      setLocalError("Vui lòng nhập tên khóa học.");
      return;
    }
    if (!Number.isFinite(numDuration) || numDuration <= 0) {
      setLocalError("Thời lượng phải là số giờ lớn hơn 0.");
      return;
    }
    if (!Number.isFinite(numTuition) || numTuition < 0) {
      setLocalError("Học phí phải là số lớn hơn hoặc bằng 0.");
      return;
    }
    if (!trimmedDesc) {
      setLocalError("Vui lòng nhập mô tả khóa học.");
      return;
    }

    const syllabus = syllabusText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    onSubmit({
      courseName: trimmedName,
      duration: Math.round(numDuration),
      tuition: Math.round(numTuition),
      description: trimmedDesc,
      status,
      category,
      level: level.trim() || "Cơ bản",
      schedule: schedule.trim() || "Đang cập nhật",
      startDate: startDate.trim(),
      syllabus
    });
  };

  const displayError = localError || serverError;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Chỉnh sửa khóa học" : "Thêm khóa học mới"}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 className="modal-title" style={{ marginTop: 0 }}>
              {isEditing
                ? `Chỉnh sửa khóa học #${initialCourse.id}`
                : "Thêm khóa học mới"}
            </h2>
            <p className="section-desc">
              Dữ liệu sẽ được lưu trực tiếp vào cơ sở dữ liệu MongoDB.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng biểu mẫu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {displayError && (
          <div className="notice-banner error" role="alert" style={{ marginBottom: 16 }}>
            <div className="notice-banner-content">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{displayError}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="course-form">
          <div className="form-group">
            <label htmlFor="courseName" className="form-label">
              Tên khóa học *
            </label>
            <input
              id="courseName"
              type="text"
              className="form-input"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="Ví dụ: Lập trình TypeScript & Next.js"
              maxLength={160}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="duration" className="form-label">
                Thời lượng (giờ) *
              </label>
              <input
                id="duration"
                type="number"
                min="1"
                step="1"
                className="form-input"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tuition" className="form-label">
                Học phí (VNĐ) *
              </label>
              <input
                id="tuition"
                type="number"
                min="0"
                step="50000"
                className="form-input"
                value={tuition}
                onChange={(e) => setTuition(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Nhóm kỹ năng
              </label>
              <select
                id="category"
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="level" className="form-label">
                Trình độ
              </label>
              <input
                id="level"
                type="text"
                className="form-input"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                placeholder="Cơ bản / Trung cấp / Nâng cao"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="schedule" className="form-label">
                Lịch học dự kiến
              </label>
              <input
                id="schedule"
                type="text"
                className="form-input"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Thứ 2 – 4 – 6 (19:00 – 21:00)"
              />
            </div>

            <div className="form-group">
              <label htmlFor="startDate" className="form-label">
                Ngày khai giảng
              </label>
              <input
                id="startDate"
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Mô tả khóa học *
            </label>
            <textarea
              id="description"
              className="form-input form-textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tóm tắt mục tiêu và đầu ra của khóa học..."
              maxLength={1200}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="syllabus" className="form-label">
              Nội dung chính (mỗi dòng 1 học phần)
            </label>
            <textarea
              id="syllabus"
              className="form-input form-textarea"
              rows={3}
              value={syllabusText}
              onChange={(e) => setSyllabusText(e.target.value)}
              placeholder={"Chương 1: Nền tảng\nChương 2: Thực hành dự án\nChương 3: Triển khai"}
            />
          </div>

          <label className="toggle-label" style={{ width: "fit-content" }}>
            <input
              type="checkbox"
              checked={status}
              onChange={(e) => setStatus(e.target.checked)}
            />
            Đang mở lớp tuyển sinh
          </label>

          <div className="modal-footer" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onClose}
              disabled={submitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={submitting}
            >
              {submitting
                ? "Đang lưu..."
                : isEditing
                  ? "Lưu thay đổi"
                  : "Tạo khóa học"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
