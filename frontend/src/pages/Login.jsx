import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api'

export default function LoginPage({ handleLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const data = await login(username, password)
      handleLogin(data.access_token, data.role)
    } catch (err) {
      console.error('Login error:', err)
      setError(err.message || 'Invalid credentials or server error')
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="card auth-card auth-split">
        <div className="auth-form">
          <span className="auth-badge">Secure Portal</span>
          <h2>Sign in to your account</h2>
          <p>Access the face-recognition attendance system with your secure credentials.</p>
          <form onSubmit={handleSubmit}>
            <label>Email</label>
            <input type="email" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin@example.com" required disabled={loading} />
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="admin123" required disabled={loading} />
            {error && <div className="alert">{error}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
          </form>
        </div>

        <aside className="auth-panel">
          <div className="auth-panel-header">
            <h3>Premium Attendance Experience</h3>
            <p>Manage users, capture faces, and review attendance with modern analytics.</p>
          </div>
          <ul className="feature-list">
            <li>Fast, secure login flow</li>
            <li>Role-based dashboard access</li>
            <li>Live camera attendance capture</li>
            <li>Reports export and downloadable insights</li>
          </ul>
        </aside>
      </section>
    </main>
  )
}
