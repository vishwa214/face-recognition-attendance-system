export default function SkeletonLoader({ type = 'card', count = 3 }) {
  if (type === 'card') {
    return (
      <>
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="skeleton skeleton-card">
              <div className="skeleton-line skeleton-title"></div>
              <div className="skeleton-line"></div>
              <div className="skeleton-line" style={{ width: '80%' }}></div>
            </div>
          ))}
      </>
    )
  }

  if (type === 'table') {
    return (
      <div className="skeleton-table">
        {Array(count)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-line"></div>
              <div className="skeleton-line"></div>
              <div className="skeleton-line"></div>
              <div className="skeleton-line"></div>
            </div>
          ))}
      </div>
    )
  }

  return null
}
