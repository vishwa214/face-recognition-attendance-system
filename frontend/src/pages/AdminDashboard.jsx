import { useEffect, useState } from 'react'
import { getAttendance, getAdminStudents, getAdminFaculty } from '../api'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import SkeletonLoader from '../components/SkeletonLoader'

export default function AdminDashboard() {
  const [report, setReport] = useState([])
  const [students, setStudents] = useState([])
  const [faculty, setFaculty] = useState([])
  const [counts, setCounts] = useState({ students: 0, faculty: 0, attendance: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([getAdminStudents(), getAdminFaculty(), getAttendance('admin')])
      .then(([studentsData, facultyData, attendanceData]) => {
        setStudents(studentsData)
        setFaculty(facultyData)
        setReport(attendanceData)
        setCounts({
          students: studentsData.length,
          faculty: facultyData.length,
          attendance: attendanceData.length,
        })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <main className="dashboard-page">
        <SkeletonLoader type="card" count={3} />
      </main>
    )
  }

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Admin Dashboard</h1>
        <p>Manage students, faculty, classes, and attendance analytics.</p>
      </section>
      <section className="summary-panel">
        <article className="stat-card">
          <h3>Total Students</h3>
          <p>{counts.students}</p>
        </article>
        <article className="stat-card">
          <h3>Total Faculty</h3>
          <p>{counts.faculty}</p>
        </article>
        <article className="stat-card">
          <h3>Total Attendance Records</h3>
          <p>{counts.attendance}</p>
        </article>
      </section>
      <section className="grid-col-2">
        <article className="panel-card">
          <h2>Latest Students</h2>
          {students.length === 0 ? (
            <EmptyState icon="👨‍🎓" title="No Students" message="No students found in the system" />
          ) : (
            <ul>
              {students.slice(0, 5).map((student) => (
                <li key={student.id}>{student.full_name} • {student.email}</li>
              ))}
            </ul>
          )}
        </article>
        <article className="panel-card">
          <h2>Latest Faculty</h2>
          {faculty.length === 0 ? (
            <EmptyState icon="👨‍🏫" title="No Faculty" message="No faculty members found" />
          ) : (
            <ul>
              {faculty.slice(0, 5).map((member) => (
                <li key={member.id}>{member.full_name} • {member.email}</li>
              ))}
            </ul>
          )}
        </article>
      </section>
      <section className="table-card">
        <h2>Recent Attendance Records</h2>
        {report.length === 0 ? (
          <EmptyState icon="📋" title="No Records" message="No attendance records found" />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>ID</th><th>Student</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {report.slice(0, 6).map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.student_id}</td>
                    <td>{row.status}</td>
                    <td>{new Date(row.date).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
