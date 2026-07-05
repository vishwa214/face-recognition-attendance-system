import { useEffect, useState } from 'react'
import { getAttendance, getAdminStudents, downloadAttendanceReport } from '../api'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import SkeletonLoader from '../components/SkeletonLoader'

const branches = ['CSE', 'EE', 'ECE', 'AIML']
const semesters = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2']

export default function Reports() {
  const [records, setRecords] = useState([])
  const [students, setStudents] = useState([])
  const [branch, setBranch] = useState('')
  const [semester, setSemester] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [downloadLoading, setDownloadLoading] = useState(false)

  async function loadRecords() {
    setLoading(true)
    try {
      const [attendanceData, studentData] = await Promise.all([
        getAttendance('admin'),
        getAdminStudents(),
      ])
      setRecords(attendanceData)
      setStudents(studentData)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const filteredRecords = records.filter((record) => {
    let matchesBranch = !branch || record.branch === branch
    let matchesSemester = !semester || record.year === semester
    let matchesDate = true

    if (selectedDate) {
      const recordDate = new Date(record.date).toISOString().split('T')[0]
      matchesDate = recordDate === selectedDate
    }

    return matchesBranch && matchesSemester && matchesDate
  })

  const filteredStudents = students.filter((student) => {
    return (
      (!branch || student.branch === branch) &&
      (!semester || student.year === semester)
    )
  })

  const presentStudentIds = new Set(filteredRecords.map((record) => record.student_id))
  const presentCount = presentStudentIds.size
  const absentCount = Math.max(filteredStudents.length - presentCount, 0)

  async function handleDownload() {
    setDownloadLoading(true)
    try {
      await downloadAttendanceReport({ branch, year: semester })
    } catch (err) {
      console.error(err)
    }
    setDownloadLoading(false)
  }

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Reports & Exports</h1>
        <p>Filter attendance by branch and semester, review the metrics, and download polished Excel reports.</p>
      </section>
      <section className="card" style={{ marginBottom: '1rem' }}>
        <h2>Report Filters</h2>
        <div className="form-grid" style={{ gap: '1rem', alignItems: 'flex-end' }}>
          <div>
            <label>Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <div>
            <label>Branch</label>
            <select value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="">All branches</option>
              {branches.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Semester</label>
            <select value={semester} onChange={(e) => setSemester(e.target.value)}>
              <option value="">All semesters</option>
              {semesters.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <button className="btn btn-primary" onClick={handleDownload} disabled={downloadLoading}>
              {downloadLoading ? (
                <>
                  <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
                  Downloading...
                </>
              ) : (
                'Download Excel'
              )}
            </button>
          </div>
        </div>
        <div className="summary-panel" style={{ marginTop: '1rem' }}>
          {selectedDate && (
            <article className="stat-card small-card" style={{ gridColumn: 'span 1' }}>
              <h3>Selected Date</h3>
              <p style={{ fontSize: '1.1rem', color: '#cbd5e1' }}>{new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</p>
              <button className="btn btn-small btn-secondary" onClick={() => setSelectedDate('')} style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                Clear Date
              </button>
            </article>
          )}
          <article className="stat-card small-card">
            <h3>Present</h3>
            <p>{presentCount}</p>
          </article>
          <article className="stat-card small-card">
            <h3>Absent</h3>
            <p>{absentCount}</p>
          </article>
          <article className="stat-card small-card">
            <h3>Total Students</h3>
            <p>{filteredStudents.length}</p>
          </article>
        </div>
      </section>
      <section className="table-card">
        <h2>Recent Export Data</h2>
        {loading ? (
          <SkeletonLoader type="table" count={6} />
        ) : filteredRecords.length === 0 ? (
          <EmptyState
            icon="📊"
            title="No Records Found"
            message={selectedDate || branch || semester ? "No attendance records match your filters. Try adjusting the date, branch, or semester." : "No attendance records have been created yet."}
            action={selectedDate || branch || semester ? { label: "Clear Filters", onClick: () => { setSelectedDate(''); setBranch(''); setSemester(''); } } : null}
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Branch</th>
                  <th>Year</th>
                  <th>Section</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.slice(0, 10).map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.student_id}</td>
                    <td>{row.branch || '–'}</td>
                    <td>{row.year || '–'}</td>
                    <td>{row.section || '–'}</td>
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
