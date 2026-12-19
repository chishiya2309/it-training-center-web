import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GraduationCap,
  Search,
  X,
  Bookmark,
  Scale,
  RefreshCw,
  Wifi,
  WifiOff,
  Loader2,
  Check,
  AlertCircle,
  Settings,
  Plus
} from "lucide-react";
import {
  createCourse,
  deleteCourse,
  fetchCenter,
  fetchCourseById,
  fetchCourses,
  fetchHealth,
  searchCourses,
  updateCourse
} from "./api/client";
import { useDebounce } from "./hooks/useDebounce";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { CourseCard } from "./components/CourseCard";
import { CourseDetailModal } from "./components/CourseDetailModal";
import { CompareModal } from "./components/CompareModal";
import { CourseFormModal } from "./components/CourseFormModal";
import { DeleteConfirmModal } from "./components/DeleteConfirmModal";
import { CenterSection } from "./components/CenterSection";
import { SkeletonCard } from "./components/SkeletonCard";
import { calcCostPerHour } from "./utils/format";

function readCourseParamFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("course");
}

function updateCourseParamInUrl(courseId) {
  const url = new URL(window.location.href);
  if (courseId === null || courseId === undefined) {
    url.searchParams.delete("course");
  } else {
    url.searchParams.set("course", String(courseId));
  }
  window.history.pushState({}, "", url.toString());
}

function sortCoursesClient(list, sortKey) {
  if (!sortKey) return list;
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
      return copy.sort(
        (a, b) =>
          calcCostPerHour(a.tuition, a.duration) -
          calcCostPerHour(b.tuition, b.duration)
      );
    default:
      return copy;
  }
}

export default function App() {
  // Server & Center state
  const [health, setHealth] = useState({ status: "checking", message: "Đang kiểm tra..." });
  const [center, setCenter] = useState(null);

  // Catalog state
  const [courses, setCourses] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [totalStats, setTotalStats] = useState({ total: null, open: null });
  const [loading, setLoading] = useState(true);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  // Filters
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);
  const [openOnly, setOpenOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("");

  // Student helpers (persisted)
  const [savedIds, setSavedIds] = useLocalStorage("itc_saved_courses", []);
  const [compareList, setCompareList] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Admin CRUD state
  const [adminMode, setAdminMode] = useState(false);
  const [formModalState, setFormModalState] = useState({ open: false, course: null });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Detail modal state (deep-linked via ?course=<id>)
  const [activeCourseId, setActiveCourseId] = useState(() => readCourseParamFromUrl());
  const [detailCourse, setDetailCourse] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailTick, setDetailTick] = useState(0);

  // Toast feedback
  const [toast, setToast] = useState("");
  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Listen for browser Back/Forward on ?course=
  useEffect(() => {
    const onPopState = () => {
      setActiveCourseId(readCourseParamFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Load Health + Center Info
  useEffect(() => {
    const controller = new AbortController();

    fetchHealth({ signal: controller.signal })
      .then((res) => {
        setHealth({
          status: "online",
          database: res.database,
          message: res.message || "Máy chủ đang hoạt động"
        });
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setHealth({
          status: "offline",
          message: "Không kết nối được máy chủ"
        });
      });

    fetchCenter({ signal: controller.signal })
      .then((res) => {
        setCenter(res.data);
        if (res.data?.name) {
          document.title = `${res.data.name} — Tra cứu & So sánh Khóa học`;
        }
      })
      .catch(() => {
        // Center error is handled gracefully via main error banner if API is unreachable
      });

    return () => controller.abort();
  }, [reloadTick]);

  // Load Courses (via GET /api/courses or GET /api/courses/search?name=...)
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setSlowLoading(false);

    const slowTimer = setTimeout(() => {
      setSlowLoading(true);
    }, 3000);

    const trimmedQuery = debouncedSearch.trim();
    const requestPromise = trimmedQuery
      ? searchCourses({
          name: trimmedQuery,
          openOnly,
          signal: controller.signal
        })
      : fetchCourses({
          openOnly,
          sort: sortBy,
          signal: controller.signal
        });

    requestPromise
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setCourses(list);

        if (!trimmedQuery && !openOnly) {
          const cats = Array.from(
            new Set(list.map((c) => c.category).filter(Boolean))
          );
          setAllCategories(cats);
          setTotalStats({
            total: list.length,
            open: list.filter((c) => c.status).length
          });
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(
          err.message ||
            "Không thể tải danh sách khóa học. Hãy kiểm tra kết nối máy chủ Backend."
        );
      })
      .finally(() => {
        clearTimeout(slowTimer);
        if (!controller.signal.aborted) {
          setLoading(false);
          setSlowLoading(false);
        }
      });

    return () => {
      clearTimeout(slowTimer);
      controller.abort();
    };
  }, [debouncedSearch, openOnly, sortBy, reloadTick]);

  // Load Course Detail (GET /api/courses/:id) whenever activeCourseId changes
  useEffect(() => {
    if (!activeCourseId) {
      setDetailCourse(null);
      setDetailError("");
      setDetailLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setDetailLoading(true);
    setDetailError("");
    setDetailCourse(null);

    fetchCourseById(activeCourseId, { signal: controller.signal })
      .then((res) => {
        setDetailCourse(res.data);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setDetailError(err.message || "Không tìm thấy thông tin khóa học.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeCourseId, detailTick]);

  // Filtered & sorted courses for display
  const displayedCourses = useMemo(() => {
    let list = courses;

    if (selectedCategory !== "Tất cả") {
      list = list.filter((c) => c.category === selectedCategory);
    }

    if (savedOnly) {
      list = list.filter((c) => savedIds.includes(c.id));
    }

    if (debouncedSearch.trim() && sortBy) {
      list = sortCoursesClient(list, sortBy);
    }

    return list;
  }, [courses, selectedCategory, savedOnly, savedIds, debouncedSearch, sortBy]);

  // Student actions
  const handleOpenDetail = useCallback((id) => {
    setActiveCourseId(String(id));
    updateCourseParamInUrl(id);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setActiveCourseId(null);
    updateCourseParamInUrl(null);
  }, []);

  const handleToggleSave = useCallback(
    (courseId) => {
      setSavedIds((prev) => {
        const exists = prev.includes(courseId);
        showToast(exists ? "Đã bỏ khỏi danh sách lưu" : "Đã lưu khóa học vào danh sách");
        return exists ? prev.filter((id) => id !== courseId) : [...prev, courseId];
      });
    },
    [setSavedIds, showToast]
  );

  const handleToggleCompare = useCallback(
    (course) => {
      setCompareList((prev) => {
        const exists = prev.some((item) => item.id === course.id);
        if (exists) {
          return prev.filter((item) => item.id !== course.id);
        }
        if (prev.length >= 3) {
          showToast("Chỉ có thể so sánh tối đa 3 khóa học cùng lúc");
          return prev;
        }
        showToast(`Đã thêm "${course.courseName}" vào bảng so sánh`);
        return [...prev, course];
      });
    },
    [showToast]
  );

  const handleCopyText = useCallback(
    async (text, successMessage) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMessage);
      } catch {
        showToast("Không thể sao chép tự động trên trình duyệt này");
      }
    },
    [showToast]
  );

  const handleShareCourseLink = useCallback(
    (courseId) => {
      const url = new URL(window.location.href);
      url.searchParams.set("course", String(courseId));
      handleCopyText(url.toString(), "Đã sao chép đường dẫn khóa học");
    },
    [handleCopyText]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput("");
    setOpenOnly(false);
    setSelectedCategory("Tất cả");
    setSavedOnly(false);
    setSortBy("");
  }, []);

  // Admin CRUD actions
  const handleOpenCreateModal = useCallback(() => {
    setFormError("");
    setFormModalState({ open: true, course: null });
  }, []);

  const handleOpenEditModal = useCallback((course) => {
    setFormError("");
    setFormModalState({ open: true, course });
  }, []);

  const handleSubmitCourseForm = useCallback(
    async (payload) => {
      setFormSubmitting(true);
      setFormError("");
      try {
        if (formModalState.course) {
          const res = await updateCourse(formModalState.course.id, payload);
          const updated = res.data;
          setCompareList((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
          showToast(`Đã cập nhật khóa học "${updated.courseName}"`);
        } else {
          const res = await createCourse(payload);
          showToast(`Đã thêm khóa học "${res.data.courseName}"`);
        }
        setFormModalState({ open: false, course: null });
        setReloadTick((t) => t + 1);
      } catch (err) {
        setFormError(err.message || "Không thể lưu khóa học. Vui lòng thử lại.");
      } finally {
        setFormSubmitting(false);
      }
    },
    [formModalState.course, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCourse(deleteTarget.id);
      setSavedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      setCompareList((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (activeCourseId && Number(activeCourseId) === deleteTarget.id) {
        handleCloseDetail();
      }
      showToast(`Đã xóa khóa học "${deleteTarget.courseName}"`);
      setDeleteTarget(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      showToast(err.message || "Không thể xóa khóa học.");
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, activeCourseId, handleCloseDetail, setSavedIds, showToast]);

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    openOnly ||
    selectedCategory !== "Tất cả" ||
    savedOnly ||
    sortBy !== "";

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <GraduationCap size={22} />
            </div>
            <div className="brand-text">
              <p className="brand-name">
                {center?.name || "Trung tâm Đào tạo Tin học"}
              </p>
              <p className="brand-sub">Cổng tra cứu & so sánh khóa học</p>
            </div>
          </div>

          <div className="header-actions">
            <span
              className={`health-badge ${health.status}`}
              title={
                health.database
                  ? `${health.message} (MongoDB: ${health.database})`
                  : health.message
              }
            >
              {health.status === "online" ? (
                <Wifi size={14} aria-hidden="true" />
              ) : health.status === "offline" ? (
                <WifiOff size={14} aria-hidden="true" />
              ) : (
                <Loader2 size={14} aria-hidden="true" />
              )}
              {health.status === "online"
                ? "API hoạt động"
                : health.status === "offline"
                  ? "API ngoại tuyến"
                  : "Đang kiểm tra"}
            </span>

            <button
              type="button"
              className={`btn btn-sm ${savedOnly ? "btn-active" : ""}`}
              onClick={() => setSavedOnly((prev) => !prev)}
            >
              <Bookmark size={15} fill={savedOnly ? "currentColor" : "none"} aria-hidden="true" />
              Đã lưu
              {savedIds.length > 0 && (
                <span className="count-pill">{savedIds.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`btn btn-sm ${adminMode ? "btn-active" : ""}`}
              onClick={() => setAdminMode((prev) => !prev)}
              aria-pressed={adminMode}
            >
              <Settings size={15} aria-hidden="true" />
              Quản trị
            </button>

            <a href="#lien-he" className="btn btn-sm">
              Liên hệ trung tâm
            </a>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <h1 className="hero-title">
                Chọn đúng khóa học tin học cho mục tiêu của bạn
              </h1>
              <p className="hero-desc">
                Tìm kiếm nhanh theo tên công nghệ, lọc lớp đang mở, đối chiếu chi phí mỗi giờ học và liên hệ tư vấn trực tiếp.
              </p>
            </div>

            {totalStats.total !== null && (
              <div className="hero-summary" aria-label="Thống kê danh mục hiện tại">
                <div className="summary-tile">
                  <span className="summary-label">Tổng khóa học</span>
                  <span className="summary-value">{totalStats.total}</span>
                </div>
                <div className="summary-tile">
                  <span className="summary-label">Đang mở tuyển sinh</span>
                  <span className="summary-value">{totalStats.open}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {adminMode && (
          <section className="admin-bar" aria-label="Thanh công cụ quản trị">
            <div>
              <strong>Chế độ quản trị khóa học (MongoDB)</strong>
              <p className="admin-bar-sub">
                Bạn có thể thêm khóa học mới, chỉnh sửa thông tin hoặc xóa khóa học ngay trên danh sách bên dưới.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleOpenCreateModal}
            >
              <Plus size={16} aria-hidden="true" />
              Thêm khóa học mới
            </button>
          </section>
        )}

        {slowLoading && (
          <div className="notice-banner" role="status">
            <div className="notice-banner-content">
              <Loader2 size={18} aria-hidden="true" />
              <span>
                Máy chủ đang khởi động lại (Render cold-start), vui lòng chờ vài giây...
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="notice-banner error" role="alert">
            <div className="notice-banner-content">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setReloadTick((t) => t + 1)}
            >
              <RefreshCw size={14} aria-hidden="true" />
              Thử lại
            </button>
          </div>
        )}

        <section className="toolbar" aria-label="Tìm kiếm và lọc khóa học">
          <div className="toolbar-top">
            <div className="search-box">
              <Search size={18} className="search-icon" aria-hidden="true" />
              <input
                type="text"
                className="search-input"
                placeholder="Tìm khóa học (vd: React, Node.js, Python, C++, lap trinh...)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Tìm kiếm khóa học theo tên"
              />
              {searchInput && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchInput("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>

            <label className="toggle-label">
              <input
                type="checkbox"
                checked={openOnly}
                onChange={(e) => setOpenOnly(e.target.checked)}
              />
              Chỉ khóa đang mở lớp
            </label>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sắp xếp khóa học"
            >
              <option value="">Sắp xếp: Mặc định</option>
              <option value="tuition_asc">Học phí: Thấp đến cao</option>
              <option value="tuition_desc">Học phí: Cao đến thấp</option>
              <option value="cost_per_hour_asc">Đơn giá/giờ: Tốt nhất</option>
              <option value="duration_asc">Thời lượng: Ngắn nhất</option>
              <option value="duration_desc">Thời lượng: Dài nhất</option>
            </select>
          </div>

          <div className="toolbar-bottom">
            <div className="category-chips" role="group" aria-label="Lọc theo nhóm kỹ năng">
              {["Tất cả", ...allCategories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="results-meta">
              {loading
                ? "Đang tải khóa học..."
                : `Hiển thị ${displayedCourses.length} khóa học`}
              {hasActiveFilters && !loading && (
                <>
                  {" "}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: "2px 8px" }}
                    onClick={handleResetFilters}
                  >
                    Xóa bộ lọc
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {loading ? (
          <section className="course-grid" aria-label="Đang tải khóa học">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </section>
        ) : displayedCourses.length === 0 ? (
          <section className="empty-state">
            <div className="empty-icon">
              <Search size={24} aria-hidden="true" />
            </div>
            <h2 className="empty-title">Không tìm thấy khóa học phù hợp</h2>
            <p className="empty-desc">
              {savedOnly && savedIds.length === 0
                ? "Bạn chưa lưu khóa học nào. Hãy bấm biểu tượng đánh dấu trên thẻ khóa học để lưu lại xem sau."
                : "Thử đổi từ khóa tìm kiếm, tắt bộ lọc chỉ xem lớp đang mở hoặc chọn lại nhóm kỹ năng."}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleResetFilters}
            >
              Xem tất cả khóa học
            </button>
          </section>
        ) : (
          <section className="course-grid" aria-label="Danh sách khóa học">
            {displayedCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isSaved={savedIds.includes(course.id)}
                isCompared={compareList.some((item) => item.id === course.id)}
                adminMode={adminMode}
                onToggleSave={handleToggleSave}
                onToggleCompare={handleToggleCompare}
                onOpenDetail={handleOpenDetail}
                onEdit={handleOpenEditModal}
                onDelete={setDeleteTarget}
              />
            ))}
          </section>
        )}

        <CenterSection center={center} onCopy={handleCopyText} />
      </main>

      {compareList.length > 0 && (
        <aside className="compare-bar" aria-label="Thanh so sánh khóa học">
          <div className="compare-bar-items">
            <strong style={{ fontSize: "0.875rem", marginRight: 4 }}>
              So sánh ({compareList.length}/3):
            </strong>
            {compareList.map((item) => (
              <span key={item.id} className="compare-pill">
                <span>{item.courseName}</span>
                <button
                  type="button"
                  onClick={() => handleToggleCompare(item)}
                  aria-label={`Bỏ ${item.courseName}`}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setCompareList([])}
            >
              Xóa
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCompareModal(true)}
            >
              <Scale size={14} aria-hidden="true" />
              So sánh ngay
            </button>
          </div>
        </aside>
      )}

      {activeCourseId && (
        <CourseDetailModal
          courseId={activeCourseId}
          course={detailCourse}
          loading={detailLoading}
          error={detailError}
          center={center}
          isSaved={detailCourse ? savedIds.includes(detailCourse.id) : false}
          isCompared={
            detailCourse
              ? compareList.some((item) => item.id === detailCourse.id)
              : false
          }
          onClose={handleCloseDetail}
          onToggleSave={handleToggleSave}
          onToggleCompare={handleToggleCompare}
          onShareLink={handleShareCourseLink}
          onRetry={() => setDetailTick((t) => t + 1)}
        />
      )}

      {showCompareModal && compareList.length > 0 && (
        <CompareModal
          courses={compareList}
          onRemove={(id) =>
            setCompareList((prev) => {
              const next = prev.filter((item) => item.id !== id);
              if (next.length === 0) setShowCompareModal(false);
              return next;
            })
          }
          onClearAll={() => {
            setCompareList([]);
            setShowCompareModal(false);
          }}
          onClose={() => setShowCompareModal(false)}
          onOpenDetail={handleOpenDetail}
        />
      )}

      {formModalState.open && (
        <CourseFormModal
          initialCourse={formModalState.course}
          submitting={formSubmitting}
          serverError={formError}
          onSubmit={handleSubmitCourseForm}
          onClose={() => setFormModalState({ open: false, course: null })}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          course={deleteTarget}
          deleting={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
