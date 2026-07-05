export default function FormErrors({ errors = {}, className = '' }) {
  if (!errors || Object.keys(errors).length === 0) return null

  return (
    <div className={`form-errors ${className}`}>
      {Object.entries(errors).map(([field, error]) => (
        <div key={field} className="error-item">
          <span className="error-icon">⚠️</span>
          <span className="error-text">
            <strong>{field}:</strong> {error}
          </span>
        </div>
      ))}
    </div>
  )
}
