import { Bookmark, Scale, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { calcCostPerHour, formatVnd } from "../utils/format";

export function CourseCard({
  course,
  isSaved,
  isCompared,
  adminMode,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onEdit,
  onDelete
}) {
  const costPerHour = calcCostPerHour(course.tuition, course.duration);

  return (
    <article className="course-card">
      <div className="card-top">
        <span className={`status-tag ${course.status ? "open" : "closed"}`}>
          {course.status ? "Đang mở lớp" : "Tạm đóng lớp"}
        </span>
        {course.category && (
          <span className="category-label">{course.category}</span>
        )}
      </div>

      <h3 className="course-title">{course.courseName}</h3>
      <p className="course-desc">{course.description}</p>

      <div className="course-metrics">
        <div className="metric-item">
          <span className="metric-label">Học phí</span>
          <span className="metric-value">{formatVnd(course.tuition)}</span>
          {costPerHour > 0 && (
            <span className="metric-sub">~{formatVnd(costPerHour)}/giờ</span>
          )}
        </div>
        <div className="metric-item">
          <span className="metric-label">Thời lượng</span>
          <span className="metric-value">{course.duration} giờ</span>
          {course.level && <span className="metric-sub">{course.level}</span>}
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onOpenDetail(course.id)}
        >
          Xem chi tiết
          <ArrowRight size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`btn btn-sm ${isSaved ? "btn-active" : ""}`}
          onClick={() => onToggleSave(course.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? "Bỏ lưu khóa học" : "Lưu khóa học"}
          title={isSaved ? "Đã lưu" : "Lưu khóa học"}
        >
          <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`btn btn-sm ${isCompared ? "btn-active" : ""}`}
          onClick={() => onToggleCompare(course)}
          aria-pressed={isCompared}
          aria-label={isCompared ? "Bỏ khỏi danh sách so sánh" : "Thêm vào so sánh"}
          title={isCompared ? "Đang so sánh" : "So sánh khóa học"}
        >
          <Scale size={15} aria-hidden="true" />
        </button>
      </div>

      {adminMode && (
        <div className="card-admin-actions">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onEdit(course)}
          >
            <Pencil size={14} aria-hidden="true" />
            Sửa
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onDelete(course)}
          >
            <Trash2 size={14} aria-hidden="true" />
            Xóa
          </button>
        </div>
      )}
    </article>
  );
}
