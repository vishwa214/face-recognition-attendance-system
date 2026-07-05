import { useState, useEffect } from 'react'
import Spinner from './Spinner'
import EmptyState from './EmptyState'

export default function UserProfile({ userId, userType, onClose }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [attendanceStats, setAttendanceStats] = useState(null)

  useEffect(() => {
    loadUserProfile()
  }, [userId, userType])

  async function loadUserProfile() {
    setLoading(true)
    try {
      // This would need to be implemented in the API
      // const userData = await getUserProfile(userId, userType)
      // const stats = await getUserAttendanceStats(userId)
      // setUser(userData)
      // setAttendanceStats(stats)

      // Mock data for now
      setUser({
        id: userId,
        full_name: 'John Doe',
        email: 'john.doe@example.com',
        student_id: 'STU001',
        branch: 'CSE',
        year: '3-1',
        department: 'Computer Science',
        created_at: '2024-01-15'
      })

      setAttendanceStats({
        total_present: 45,
        total_absent: 5,
        attendance_percentage: 90,
        last_attendance: '2024-01-20'
      })
    } catch (error) {
      console.error('Error loading user profile:', error)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="profile-card">
        <Spinner size="lg" message="Loading profile..." />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="profile-card">
        <EmptyState
          icon="👤"
          title="User Not Found"
          message="The requested user profile could not be loaded."
          action={{ label: "Go Back", onClick: onClose }}
        />
      </div>
    )
  }

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  return (
    <div className="profile-card">
      <div className="profile-header">
        <div className="profile-avatar">
          {getInitials(user.full_name)}
        </div>
        <div className="profile-info">
          <h2>{user.full_name}</h2>
          <p>{user.email}</p>
          {user.student_id && <p>Student ID: {user.student_id}</p>}
        </div>
      </div>

      <div className="profile-details">
        <div className="detail-item">
          <span className="detail-label">Branch</span>
          <span className="detail-value">{user.branch}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Year/Semester</span>
          <span className="detail-value">{user.year}</span>
        </div>
        {user.department && (
          <div className="detail-item">
            <span className="detail-label">Department</span>
            <span className="detail-value">{user.department}</span>
          </div>
        )}
        <div className="detail-item">
          <span className="detail-label">Joined</span>
          <span className="detail-value">{new Date(user.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      {attendanceStats && (
        <div className="profile-details" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#e2e8f0' }}>Attendance Statistics</h3>
          <div className="detail-item">
            <span className="detail-label">Total Present</span>
            <span className="detail-value">{attendanceStats.total_present}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Total Absent</span>
            <span className="detail-value">{attendanceStats.total_absent}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Attendance %</span>
            <span className="detail-value" style={{ color: attendanceStats.attendance_percentage >= 75 ? '#22c55e' : '#ef4444' }}>
              {attendanceStats.attendance_percentage}%
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Last Attendance</span>
            <span className="detail-value">{new Date(attendanceStats.last_attendance).toLocaleDateString()}</span>
          </div>
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button className="btn btn-primary">
          Edit Profile
        </button>
      </div>
    </div>
  )
}
