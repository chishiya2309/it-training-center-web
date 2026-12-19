import { useEffect } from "react";
import {
  X,
  Phone,
  Mail,
  Share2,
  Bookmark,
  Scale,
  AlertCircle
} from "lucide-react";
import { calcCostPerHour, formatDateVi, formatVnd } from "../utils/format";

export function CourseDetailModal({
  courseId,
  course,
  loading,
  error,
  center,
  isSaved,
  isCompared,
  onClose,
  onToggleSave,
  onToggleCompare,
  onShareLink,
  onRetry
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const mailSubject = course
    ? encodeURIComponent(`Tư vấn khóa học: ${course.courseName} (Mã #${course.id})`)
    : "";
  const mailBody = course
    ? encodeURIComponent(
        `Chào ${center?.name || "Trung tâm"},\n\nMình muốn nhận tư vấn chi tiết và lịch khai giảng cho khóa học "${course.courseName}" (${course.duration} giờ).\n\nCảm ơn trung tâm!`
      )
    : "";

  const costPerHour = course ? calcCostPerHour(course.tuition, course.duration) : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết khóa học"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            {course && (
              <span className={`status-tag ${course.status ? "open" : "closed"}`}>
                {course.status ? "Đang mở lớp" : "Tạm đóng lớp"}
              </span>
            )}
            <h2 className="modal-title">
              {loading
                ? "Đang tải chi tiết khóa học..."
                : course
                  ? course.courseName
                  : `Không tìm thấy khóa học #${courseId}`}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {loading && (
          <div>
            <div className="skeleton" style={{ height: 18, width: "90%", marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 18, width: "70%", marginBottom: 20 }} />
            <div className="detail-facts">
              <div className="skeleton" style={{ height: 68 }} />
              <div className="skeleton" style={{ height: 68 }} />
              <div className="skeleton" style={{ height: 68 }} />
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="empty-state" style={{ marginBottom: 16 }}>
            <div className="empty-icon">
              <AlertCircle size={24} aria-hidden="true" />
            </div>
            <h3 className="empty-title">Không thể tải khóa học</h3>
            <p className="empty-desc">{error}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                Quay lại danh sách
              </button>
              <button type="button" className="btn btn-sm" onClick={onRetry}>
                Thử lại
              </button>
            </div>
          </div>
        )}

        {!loading && course && (
          <>
            <p style={{ marginTop: 0, color: "var(--ink-secondary)" }}>
              {course.description}
            </p>

            <div className="detail-facts">
              <div className="fact-box">
                <span className="metric-label">Học phí trọn khóa</span>
                <div className="metric-value">{formatVnd(course.tuition)}</div>
                <span className="metric-sub">~{formatVnd(costPerHour)}/giờ học</span>
              </div>
              <div className="fact-box">
                <span className="metric-label">Thời lượng & trình độ</span>
                <div className="metric-value">{course.duration} giờ</div>
                <span className="metric-sub">{course.level || "Mọi trình độ"}</span>
              </div>
              <div className="fact-box">
                <span className="metric-label">Dự kiến khai giảng</span>
                <div className="metric-value">{formatDateVi(course.startDate)}</div>
                <span className="metric-sub">{course.schedule || "Linh hoạt"}</span>
              </div>
            </div>

            {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
              <div>
                <h3 style={{ fontSize: "1rem", margin: "16px 0 6px" }}>
                  Nội dung chính trong khóa học
                </h3>
                <ul className="syllabus-list">
                  {course.syllabus.map((topic, idx) => (
                    <li key={idx}>{topic}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="modal-footer">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${isSaved ? "btn-active" : ""}`}
                  onClick={() => onToggleSave(course.id)}
                >
                  <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                  {isSaved ? "Đã lưu" : "Lưu khóa học"}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${isCompared ? "btn-active" : ""}`}
                  onClick={() => onToggleCompare(course)}
                >
                  <Scale size={15} aria-hidden="true" />
                  {isCompared ? "Đang so sánh" : "So sánh"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onShareLink(course.id)}
                >
                  <Share2 size={15} aria-hidden="true" />
                  Sao chép link
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {center?.phone && (
                  <a
                    className="btn btn-sm"
                    href={`tel:${center.phone.replace(/\s+/g, "")}`}
                  >
                    <Phone size={15} aria-hidden="true" />
                    Gọi tư vấn
                  </a>
                )}
                {center?.email && (
                  <a
                    className="btn btn-primary btn-sm"
                    href={`mailto:${center.email}?subject=${mailSubject}&body=${mailBody}`}
                  >
                    <Mail size={15} aria-hidden="true" />
                    Đăng ký tư vấn qua Email
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
