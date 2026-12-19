import { useEffect } from "react";
import { X, Trash2 } from "lucide-react";
import { calcCostPerHour, formatDateVi, formatVnd } from "../utils/format";

export function CompareModal({ courses, onRemove, onClearAll, onClose, onOpenDetail }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const minCostPerHour = Math.min(
    ...courses.map((c) => calcCostPerHour(c.tuition, c.duration))
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="So sánh khóa học"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel wide">
        <div className="modal-header">
          <div>
            <h2 className="modal-title" style={{ marginTop: 0 }}>
              So sánh khóa học ({courses.length}/3)
            </h2>
            <p className="section-desc">
              Đối chiếu học phí, thời lượng và đơn giá mỗi giờ học để chọn lộ trình phù hợp nhất.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={onClearAll}>
              <Trash2 size={14} aria-hidden="true" />
              Xóa hết
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Đóng bảng so sánh"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Tiêu chí</th>
                {courses.map((course) => (
                  <td key={course.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <strong>{course.courseName}</strong>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: "2px 6px" }}
                        onClick={() => onRemove(course.id)}
                        aria-label={`Bỏ ${course.courseName}`}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Trạng thái</th>
                {courses.map((course) => (
                  <td key={course.id}>
                    <span className={`status-tag ${course.status ? "open" : "closed"}`}>
                      {course.status ? "Đang mở lớp" : "Tạm đóng lớp"}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <th>Học phí trọn khóa</th>
                {courses.map((course) => (
                  <td key={course.id}>
                    <strong>{formatVnd(course.tuition)}</strong>
                  </td>
                ))}
              </tr>
              <tr>
                <th>Thời lượng</th>
                {courses.map((course) => (
                  <td key={course.id}>{course.duration} giờ</td>
                ))}
              </tr>
              <tr>
                <th>Đơn giá / giờ học</th>
                {courses.map((course) => {
                  const rate = calcCostPerHour(course.tuition, course.duration);
                  const isBest = courses.length > 1 && rate === minCostPerHour;
                  return (
                    <td key={course.id}>
                      <div>~{formatVnd(rate)}/giờ</div>
                      {isBest && <span className="best-value">Tiết kiệm nhất/giờ</span>}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th>Trình độ</th>
                {courses.map((course) => (
                  <td key={course.id}>{course.level || "Cơ bản"}</td>
                ))}
              </tr>
              <tr>
                <th>Lịch học dự kiến</th>
                {courses.map((course) => (
                  <td key={course.id}>{course.schedule || "Đang cập nhật"}</td>
                ))}
              </tr>
              <tr>
                <th>Ngày khai giảng</th>
                {courses.map((course) => (
                  <td key={course.id}>{formatDateVi(course.startDate)}</td>
                ))}
              </tr>
              <tr>
                <th>Hành động</th>
                {courses.map((course) => (
                  <td key={course.id}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onClose();
                        onOpenDetail(course.id);
                      }}
                    >
                      Xem chi tiết
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
