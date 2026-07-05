import { useState, useRef, useEffect } from 'react'
import { registerFace } from '../api'

export default function FaceCapture() {
  const [studentId, setStudentId] = useState('')
  const [branch, setBranch] = useState('')
  const [year, setYear] = useState('')
  const [images, setImages] = useState([])
  const [capturing, setCapturing] = useState(false)
  const [message, setMessage] = useState('')
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    if (capturing) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
          }
        })
        .catch(err => setMessage(`Camera error: ${err.message}`))
    } else if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop())
    }
  }, [capturing])

  function captureImage() {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (canvas && video) {
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const base64 = canvas.toDataURL('image/jpeg')
      setImages([...images, base64])
      setMessage(`Captured ${images.length + 1} images`)
    }
  }

  async function submitFaceRegistration() {
    if (!studentId || !branch || !year || images.length < 5) {
      setMessage(`Please enter student ID, branch, year and capture at least 5 images (currently ${images.length}/5). Recommended: 15-30 images from different angles`)
      return
    }
    try {
      const result = await registerFace({
        student_id: studentId,
        branch,
        year,
        images: images
      })
      setMessage(`✅ Face registered for ${result.student_id} (${result.branch} ${result.year}). ${result.encodings_processed} images processed. Ready for attendance!`)
      setImages([])
      setStudentId('')
      setBranch('')
      setYear('')
      setCapturing(false)
    } catch (err) {
      setMessage(`❌ Error: ${err.message}`)
    }
  }

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Student Face Registration</h1>
        <p>Capture 15-30 face images from different angles for accurate face recognition</p>
        <small>Tips: Use good lighting, keep face centered, vary angles (left/right/up/down)</small>
      </section>

      <section className="grid-col-2">
        <article className="card">
          <h3>Student Information</h3>
          <label>Student ID</label>
          <input
            type="text"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Enter student ID"
          />
          <label style={{ marginTop: '1rem' }}>Branch</label>
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="">Select branch</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="ALML">ALML</option>
          </select>
          <label style={{ marginTop: '1rem' }}>Year</label>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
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
          <button
            className="btn btn-primary"
            onClick={() => setCapturing(!capturing)}
            style={{ marginTop: '1rem' }}
          >
            {capturing ? 'Stop Camera' : 'Start Camera'}
          </button>
        </article>

        <article className="card">
          <h3>Camera Feed</h3>
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: 300,
              backgroundColor: '#111',
              borderRadius: 12,
              display: capturing ? 'block' : 'none'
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
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              className="btn btn-primary"
              onClick={captureImage}
              disabled={!capturing}
            >
              Capture Image ({images.length}/30)
            </button>
          </div>
        </article>
      </section>

      <section className="card">
        <h3>Captured Images Preview ({images.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '1rem' }}>
          {images.map((img, idx) => (
            <div key={idx} style={{ position: 'relative' }}>
              <img src={img} alt={`Capture ${idx + 1}`} style={{ width: '100%', borderRadius: 8 }} />
              <button
                className="btn btn-small btn-danger"
                onClick={() => setImages(images.filter((_, i) => i !== idx))}
                style={{ position: 'absolute', top: 5, right: 5 }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Registration Status</h3>
        <p style={{ minHeight: 40, color: message.includes('✅') ? 'green' : 'red' }}>
          {message}
        </p>
        <button
          className="btn btn-primary"
          onClick={submitFaceRegistration}
          disabled={images.length < 5}
        >
          Register Face {images.length >= 5 ? '✅' : `(${images.length}/5)`}
        </button>
      </section>
    </main>
  )
}
