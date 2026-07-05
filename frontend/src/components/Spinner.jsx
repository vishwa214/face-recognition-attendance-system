export default function Spinner({ size = 'md', message = 'Loading...' }) {
  const sizeMap = {
    sm: '20px',
    md: '40px',
    lg: '60px'
  }

  return (
    <div className="spinner-container">
      <div className="spinner" style={{ width: sizeMap[size], height: sizeMap[size] }}></div>
      {message && <p className="spinner-message">{message}</p>}
    </div>
  )
}
