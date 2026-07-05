import { Routes, Route, Navigate, useNavigate, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import LoginPage from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import FacultyDashboard from './pages/FacultyDashboard'
import StudentDashboard from './pages/StudentDashboard'
import AttendanceMonitor from './pages/AttendanceMonitor'
import Reports from './pages/Reports'
import AdminManagement from './pages/AdminManagement'
import FaceCapture from './pages/FaceCapture'
import ThemeToggle from './components/ThemeToggle'

function App() {
  const [role, setRole] = useState(localStorage.getItem('attendance_role'))
  const [token, setToken] = useState(localStorage.getItem('attendance_token'))
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('attendance_theme')
    return saved ? JSON.parse(saved) : true
  })
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    localStorage.setItem('attendance_theme', JSON.stringify(isDarkMode))
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light'
  }, [isDarkMode])

  const handleLogin = (accessToken, userRole) => {
    setToken(accessToken)
    setRole(userRole)
    localStorage.setItem('attendance_token', accessToken)
    localStorage.setItem('attendance_role', userRole)
    navigate(`/${userRole}`)
  }

  useEffect(() => {
    if (!token) {
      navigate('/login')
    }
  }, [token, navigate])

  const logout = () => {
    localStorage.removeItem('attendance_token')
    localStorage.removeItem('attendance_role')
    setToken(null)
    setRole(null)
    navigate('/login')
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="brand">Face Attendance System</div>
        <nav className="nav-links">
          {role === 'admin' && (
            <>
              <Link className={location.pathname === '/admin' ? 'active' : ''} to="/admin">Dashboard</Link>
              <Link className={location.pathname === '/admin/manage' ? 'active' : ''} to="/admin/manage">Management</Link>
              <Link className={location.pathname === '/admin/face-capture' ? 'active' : ''} to="/admin/face-capture">Face Capture</Link>
              <Link className={location.pathname === '/reports' ? 'active' : ''} to="/reports">Reports</Link>
            </>
          )}
          {role === 'faculty' && (
            <>
              <Link className={location.pathname === '/faculty' ? 'active' : ''} to="/faculty">Dashboard</Link>
              <Link className={location.pathname === '/attendance' ? 'active' : ''} to="/attendance">Mark Attendance</Link>
            </>
          )}
          {role === 'student' && (
            <>
              <Link className={location.pathname === '/student' ? 'active' : ''} to="/student">Dashboard</Link>
            </>
          )}
        </nav>
        <div className="topbar-actions">
          <span className="role-chip">{role ? role.toUpperCase() : 'GUEST'}</span>
          <ThemeToggle isDarkMode={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>
      <Routes>
        <Route path="/login" element={<LoginPage handleLogin={handleLogin} />} />
        <Route path="/admin" element={role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
        <Route path="/admin/manage" element={role === 'admin' ? <AdminManagement /> : <Navigate to="/login" />} />
        <Route path="/admin/face-capture" element={role === 'admin' ? <FaceCapture /> : <Navigate to="/login" />} />
        <Route path="/faculty" element={role === 'faculty' ? <FacultyDashboard /> : <Navigate to="/login" />} />
        <Route path="/student" element={role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} />
        <Route path="/attendance" element={role === 'faculty' || role === 'admin' ? <AttendanceMonitor /> : <Navigate to="/login" />} />
        <Route path="/reports" element={role ? <Reports /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={token ? `/${role}` : '/login'} />} />
      </Routes>
    </div>
  )
}

export default App
