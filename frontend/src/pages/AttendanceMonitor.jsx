import { useState, useRef, useEffect } from 'react'
import { recognizeFace } from '../api'
import EmptyState from '../components/EmptyState'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'

export default function AttendanceMonitor() {
  const [branch, setBranch] = useState('')
  const [year, setYear] = useState('')
  const [monitoring, setMonitoring] = useState(false)
  const [recognizedStudents, setRecognizedStudents] = useState([])
  const [unknownCount, setUnknownCount] = useState(0)
  const [message, setMessage] = useState('Ready to start')
  const [loading, setLoading] = useState(false)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const intervalRef = useRef(null)

  useKeyboardShortcuts({
    Escape: () => {
      if (monitoring) stopMonitoring()
    }
  })

  useEffect(() => {
    let loadedTimer = null

    if (monitoring) {
      setLoading(true)
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.onloadedmetadata = () => {
              videoRef.current.play()
              setTimeout(() => {
                setLoading(false)
                captureAndRecognize()
              }, 500)
            }
          }
        })
        .catch(err => {
          setLoading(false)
          setMessage(`Camera error: ${err.message}`)
        })
    } else if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (loadedTimer) clearTimeout(loadedTimer)
    }
  }, [monitoring])

  async function captureAndRecognize() {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const base64 = canvas.toDataURL('image/jpeg')

    try {
      const result = await recognizeFace({
        image: base64,
        branch,
        year,
        remark: 'Live attendance'
      })

      if (result.recognized) {
        setRecognizedStudents(prev => [
          ...prev,
          {
            name: result.full_name,
            id: result.student_id,
            confidence: (result.confidence * 100).toFixed(2)
          }
        ])
        setMessage(`✅ ${result.full_name} recognized (${(result.confidence * 100).toFixed(1)}%)`)
      } else {
        setUnknownCount(prev => prev + 1)
        setMessage(`⚠️ Unknown person detected`)
      }
    } catch (err) {
      setMessage(`Recognition error: ${err.message}`)
    }
  }

  function startMonitoring() {
    if (!branch || !year) {
      setMessage('Please select branch and year first')
      return
    }
    setMessage('Starting camera and scanning...')
    setMonitoring(true)
    intervalRef.current = setInterval(captureAndRecognize, 2000)
  }

  function stopMonitoring() {
    setMonitoring(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    setMessage('Monitoring stopped — results are kept below. Clear results when ready to begin a new session.')
  }

  function clearResults() {
    setRecognizedStudents([])
    setUnknownCount(0)
    setMessage('Results cleared. Keep monitoring to scan new students.')
  }

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Live Attendance Monitor</h1>
        <p>Real-time face recognition and automatic attendance marking</p>
      </section>

      <section className="grid-col-2">
        <article className="card">
          <h3>Session Configuration</h3>
          <p style={{ marginBottom: '1rem', fontSize: '0.9rem', color: '#94a3b8' }}>
            Select branch and year once, then keep monitoring on to capture multiple students continuously. Stop only when the session is finished.
          </p>
          <label>Branch</label>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            disabled={monitoring}
          >
            <option value="">Select branch</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="ALML">ALML</option>
          </select>
          <label style={{ marginTop: '1rem' }}>Year</label>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            disabled={monitoring}
          >
            <option value="">Select year</option>
            <option value="1-1">1-1</option>
            <option value="1-2">1-2</option>
            <option value="2-1">2-1</option>
            <option value="2-2">2-2</option>
            <option value="3-1">3-1</option>
            <option value="3-2">3-2</option>
            <option value="4-1">4-1</option>
            <option value="4-2">4-2</option>
          </select>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={startMonitoring}
              disabled={monitoring}
            >
              Start Monitoring
            </button>
            <button
              className="btn btn-secondary"
              onClick={stopMonitoring}
              disabled={!monitoring}
            >
              Stop
            </button>
            <button
              className="btn btn-danger"
              onClick={clearResults}
              disabled={monitoring && recognizedStudents.length === 0 && unknownCount === 0}
            >
              Clear Results
            </button>
          </div>
        </article>

        <article className="card">
          <h3>Live Camera</h3>
          {loading && (
            <div style={{ width: '100%', height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111', borderRadius: 12 }}>
              <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
            </div>
          )}
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: 300,
              backgroundColor: '#111',
              borderRadius: 12,
              display: monitoring && !loading ? 'block' : 'none'
            }}
            autoPlay
            playsInline
          />
          <canvas
            ref={canvasRef}
            width={320}
            height={240}
            style={{ display: 'none' }}
          />
          <p style={{ textAlign: 'center', color: '#94a3b8' }}>
            {monitoring ? (loading ? 'Initializing camera...' : 'Monitoring active...') : 'Click "Start Monitoring" to begin'}
          </p>
        </article>
      </section>

      <section className="grid-col-3">
        <article className="stat-card">
          <h3>Recognized Students</h3>
          <p>{recognizedStudents.length}</p>
        </article>
        <article className="stat-card">
          <h3>Unknown Faces</h3>
          <p>{unknownCount}</p>
        </article>
        <article className="stat-card">
          <h3>Status</h3>
          <p style={{ color: message.includes('✅') ? '#86efac' : message.includes('⚠️') ? '#fbbf24' : '#94a3b8', fontSize: '0.9rem' }}>
            {message}
          </p>
        </article>
      </section>

      <section className="table-card">
        <h2>Recognized Students</h2>
        {recognizedStudents.length === 0 ? (
          <EmptyState
            icon="👥"
            title="No Students Recognized"
            message={monitoring ? "Waiting for students to be recognized..." : "Start monitoring to begin recognizing students"}
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Student ID</th>
                  <th>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {recognizedStudents.map((s, idx) => (
                  <tr key={idx}>
                    <td>{s.name}</td>
                    <td>{s.id}</td>
                    <td>{s.confidence}%</td>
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

