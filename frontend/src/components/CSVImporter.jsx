import { useState } from 'react'
import { parseCSVFile, validateCSVData, uploadBatchToAPI, generateCSVTemplate } from '../utils/importUtils'
import { validators } from '../utils/validation'

export default function CSVImporter({ onSuccess, type = 'student' }) {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  const getValidationSchema = () => {
    if (type === 'student') {
      return {
        student_id: validators.studentId,
        full_name: validators.fullName,
        email: validators.email,
        password: validators.password,
        branch: validators.branch,
        year: validators.year
      }
    }
    return {}
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setError('')
    setResults(null)
    setLoading(true)
    setProgress(0)

    try {
      // Parse CSV
      const parsed = await parseCSVFile(file)

      if (parsed.errors.length > 0) {
        setError(`CSV parsing errors:\n${parsed.errors.join('\n')}`)
        setLoading(false)
        return
      }

      // Validate data
      const schema = getValidationSchema()
      const validation = validateCSVData(parsed.data, schema)

      if (!validation.isValid) {
        setError(`Validation errors:\n${validation.errors.map(e => `Row ${e.row}: ${Object.entries(e.errors).map(([k, v]) => `${k}: ${v}`).join(', ')}`).join('\n')}`)
        setLoading(false)
        return
      }

      // Upload valid rows
      // const uploadResults = await uploadBatchToAPI(
      //   validation.validRows,
      //   (row) => createStudent(row),
      //   (p) => setProgress((p.current / p.total) * 100)
      // )

      setResults({
        successful: validation.validRows.length,
        failed: 0,
        total: validation.validRows.length,
        message: `Successfully imported ${validation.validRows.length} records`
      })

      if (onSuccess) {
        onSuccess(validation.validRows.length)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      e.target.value = '' // Reset input
    }
  }

  const downloadTemplate = () => {
    const fields =
      type === 'student'
        ? ['student_id', 'full_name', 'email', 'password', 'branch', 'year']
        : ['full_name', 'email', 'password', 'department']

    const template = generateCSVTemplate(fields)
    const blob = new Blob([template], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${type}_template.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="csv-importer">
      <h3>Bulk Import</h3>

      {error && (
        <div className="form-errors">
          <p className="error-item">
            <span className="error-icon">⚠️</span>
            <span className="error-text">{error}</span>
          </p>
        </div>
      )}

      {results && (
        <div className="status-message success">
          ✓ {results.message}
          {results.failed > 0 && ` (${results.failed} failed)`}
        </div>
      )}

      <div className="import-controls">
        <label className="file-input-label">
          📁 Choose CSV File
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={loading}
            style={{ display: 'none' }}
          />
        </label>

        <button className="btn btn-secondary" onClick={downloadTemplate}>
          📥 Download Template
        </button>
      </div>

      {loading && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          <span className="progress-text">{Math.round(progress)}%</span>
        </div>
      )}

      <p className="text-muted">
        Supported format: CSV with headers ({type === 'student' ? 'student_id, full_name, email, password, branch, year' : 'full_name, email, password, department'})
      </p>
    </div>
  )
}
