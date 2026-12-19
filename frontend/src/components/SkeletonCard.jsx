export function SkeletonCard() {
  return (
    <div className="course-card" aria-hidden="true">
      <div className="card-top">
        <div className="skeleton" style={{ height: 24, width: 100 }} />
        <div className="skeleton" style={{ height: 18, width: 64 }} />
      </div>
      <div className="skeleton" style={{ height: 24, width: "88%", marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 16, width: "100%", marginBottom: 6 }} />
      <div className="skeleton" style={{ height: 16, width: "75%", marginBottom: 18 }} />
      <div className="course-metrics">
        <div className="skeleton" style={{ height: 46 }} />
        <div className="skeleton" style={{ height: 46 }} />
      </div>
      <div className="skeleton" style={{ height: 34, width: "100%" }} />
    </div>
  );
}
