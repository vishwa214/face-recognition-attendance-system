import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAttendance, getFacultyAssignments } from '../api'

export default function FacultyDashboard() {
  const navigate = useNavigate()
  const [attendance, setAttendance] = useState([])
  const [assignments, setAssignments] = useState([])

  useEffect(() => {
    Promise.all([getFacultyAssignments(), getAttendance('faculty')])
      .then(([assignmentsData, attendanceData]) => {
        setAssignments(assignmentsData)
        setAttendance(attendanceData)
      })
      .catch(console.error)
  }, [])

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Faculty Dashboard</h1>
        <p>Open live camera attendance, manage subjects, and monitor class performance.</p>
      </section>
      <section className="grid-col-2">
        <article className="stat-card">
          <h3>Assigned classes</h3>
          <p>{assignments.length} allocation(s)</p>
        </article>
        <article className="stat-card">
          <h3>Live Attendance</h3>
          <p>Real-time face recognition with unknown face detection.</p>
          <button className="btn btn-primary" onClick={() => navigate('/attendance')} style={{ marginTop: '1rem' }}>
            Open Camera Attendance
          </button>
        </article>
      </section>
      <section className="table-card">
        <h2>Last Class Attendance</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Student ID</th><th>Student Name</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {attendance.slice(0, 6).map((row) => (
                <tr key={row.id}>
                  <td>{row.student_id}</td>
                  <td>{row.student_name}</td>
                  <td>{row.status}</td>
                  <td>{new Date(row.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
