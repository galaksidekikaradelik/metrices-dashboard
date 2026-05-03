export function CardSkeleton() {
  return (
    <div
      className="card-skeleton"
      role="status"
      aria-label="Loading metric"
      aria-busy="true"
    >
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-value" />
      <div className="skeleton-line skeleton-trend" />
    </div>
  );
}