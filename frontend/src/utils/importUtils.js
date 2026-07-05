// CSV Import/Upload Utilities

export const parseCSVFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const csv = e.target.result
        const lines = csv.trim().split('\n')

        if (lines.length < 2) {
          reject(new Error('CSV file must have at least a header row and one data row'))
          return
        }

        // Parse headers
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))

        // Parse data rows
        const data = []
        const errors = []

        for (let i = 1; i < lines.length; i++) {
          try {
            const values = parseCSVLine(lines[i])

            if (values.length !== headers.length) {
              errors.push(`Row ${i + 1}: Column count mismatch`)
              continue
            }

            const row = {}
            headers.forEach((header, index) => {
              row[header] = values[index].trim()
            })

            data.push({ row, lineNumber: i + 1 })
          } catch (error) {
            errors.push(`Row ${i + 1}: ${error.message}`)
          }
        }

        resolve({
          headers,
          data: data.map(d => d.row),
          errors,
          totalRows: lines.length - 1,
          successRows: data.length
        })
      } catch (error) {
        reject(new Error(`CSV parsing error: ${error.message}`))
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsText(file)
  })
}

// Parse a single CSV line, handling quoted values with commas
const parseCSVLine = (line) => {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"'
        i++ // Skip next quote
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }

  result.push(current)
  return result
}

// Validate parsed CSV data against expected schema
export const validateCSVData = (data, validationSchema) => {
  const errors = []
  const validRows = []

  data.forEach((row, index) => {
    const rowErrors = {}

    Object.keys(validationSchema).forEach(field => {
      const validator = validationSchema[field]
      const value = row[field]

      if (validator) {
        const error = validator(value)
        if (error) {
          rowErrors[field] = error
        }
      }
    })

    if (Object.keys(rowErrors).length > 0) {
      errors.push({ row: index + 1, errors: rowErrors })
    } else {
      validRows.push(row)
    }
  })

  return {
    validRows,
    errors,
    isValid: errors.length === 0,
    summary: `${validRows.length} valid rows, ${errors.length} invalid rows`
  }
}

// Convert CSV headers to API field names
export const mapCSVHeaders = (csvHeaders, mapping) => {
  return csvHeaders.map(header => mapping[header] || header)
}

// Generate sample CSV template
export const generateCSVTemplate = (fields) => {
  const header = fields.join(',')
  const sampleRow = fields.map((field, index) => {
    const examples = {
      student_id: 'STU001',
      full_name: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePass123',
      branch: 'CSE',
      year: '1-1',
      phone_number: '9876543210',
      address: '123 Main St'
    }
    return examples[field] || `${field}_example`
  }).join(',')

  return `${header}\n${sampleRow}`
}

// Batch upload to API
export const uploadBatchToAPI = async (rows, apiFunction, onProgress) => {
  const results = {
    successful: [],
    failed: [],
    total: rows.length
  }

  for (let i = 0; i < rows.length; i++) {
    try {
      const result = await apiFunction(rows[i])
      results.successful.push(result)

      if (onProgress) {
        onProgress({
          current: i + 1,
          total: rows.length,
          status: 'processing'
        })
      }
    } catch (error) {
      results.failed.push({
        row: i + 1,
        data: rows[i],
        error: error.message
      })
    }
  }

  return results
}

// Download CSV template
export const downloadCSVTemplate = (filename, fields) => {
  const csv = generateCSVTemplate(fields)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
