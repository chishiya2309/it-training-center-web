import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export function DeleteConfirmModal({ course, deleting, onConfirm, onCancel }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !deleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, deleting]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Xác nhận xóa khóa học"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={20} color="var(--status-error-ink)" aria-hidden="true" />
            <h2 className="modal-title" style={{ marginTop: 0, fontSize: "1.15rem" }}>
              Xác nhận xóa khóa học
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Đóng"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p style={{ margin: "0 0 18px", color: "var(--ink-secondary)" }}>
          Bạn có chắc muốn xóa khóa học{" "}
          <strong style={{ color: "var(--ink-primary)" }}>{course.courseName}</strong>{" "}
          (Mã #{course.id}) khỏi MongoDB không? Hành động này không thể hoàn tác.
        </p>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-sm"
            onClick={onCancel}
            disabled={deleting}
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Đang xóa..." : "Xóa khóa học"}
          </button>
        </div>
      </div>
    </div>
  );
}
