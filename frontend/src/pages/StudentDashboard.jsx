import { useEffect, useState } from 'react'
import { fetchProfile, getAttendance } from '../api'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#4f46e5', '#10b981', '#ef4444']

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [summary, setSummary] = useState({ total: 0, attended: 0 })

  useEffect(() => {
    Promise.all([fetchProfile('student'), getAttendance('student')])
      .then(([studentProfile, records]) => {
        setProfile(studentProfile)
        setAttendance(records)
        const total = records.length
        const attended = records.filter((row) => row.status === 'Present').length
        setSummary({ total, attended })
      })
      .catch(console.error)
  }, [])

  const absent = summary.total - summary.attended
  const percentage = summary.total ? Math.round((summary.attended / summary.total) * 100) : 0

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Student Dashboard</h1>
        <p>Welcome back{profile ? `, ${profile.full_name}` : ''}. Track your attendance summary and performance.</p>
      </section>
      <section className="grid-col-3">
        <article className="stat-card">
          <h3>Total Classes</h3>
          <p>{summary.total}</p>
        </article>
        <article className="stat-card">
          <h3>Attended</h3>
          <p>{summary.attended}</p>
        </article>
        <article className={`stat-card ${percentage < 75 ? 'warning-card' : ''}`}>
          <h3>Attendance</h3>
          <p>{percentage}%</p>
          {percentage < 75 && <small>Low attendance alert</small>}
        </article>
      </section>
      <section className="chart-card">
        <h2>Attendance Breakdown</h2>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={[{ name: 'Present', value: summary.attended }, { name: 'Absent', value: absent }]} dataKey="value" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
              <Cell fill="#10b981" />
              <Cell fill="#ef4444" />
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </section>
      <section className="table-card">
        <h2>Attendance History</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Subject</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {attendance.slice(0, 8).map((row) => (
                <tr key={row.id}>
                  <td>{row.subject_id}</td>
                  <td>{row.status}</td>
                  <td>{new Date(row.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
