// CSV Export Utilities
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) {
    alert('No data to export')
    return
  }

  // Get headers from first object
  const headers = Object.keys(data[0])

  // Create CSV content
  let csv = headers.join(',') + '\n'

  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header]
      // Escape quotes and wrap in quotes if contains comma, newline, or quote
      if (value === null || value === undefined) return ''
      const stringValue = String(value)
      if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    })
    csv += values.join(',') + '\n'
  })

  // Create blob and download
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

// Export to Excel (requires xlsx library)
export const exportToExcel = async (data, filename = 'export.xlsx') => {
  try {
    const XLSX = await import('xlsx')

    if (!data || data.length === 0) {
      alert('No data to export')
      return
    }

    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')

    // Auto-size columns
    const maxWidth = 20
    const colWidths = Object.keys(data[0]).map(key => {
      const maxLength = Math.max(
        key.length,
        ...data.map(row => String(row[key] || '').length)
      )
      return { wch: Math.min(maxLength + 2, maxWidth) }
    })
    worksheet['!cols'] = colWidths

    XLSX.writeFile(workbook, filename)
  } catch (error) {
    console.error('Excel export error:', error)
    // Fallback to CSV
    exportToCSV(data, filename.replace('.xlsx', '.csv'))
  }
}

// Generate filename with timestamp
export const generateFilename = (prefix = 'export') => {
  const date = new Date()
  const timestamp = date.toISOString().split('T')[0]
  return `${prefix}_${timestamp}.csv`
}

// Format data for export (clean up IDs, timestamps, etc.)
export const formatExportData = (data, fieldsToExclude = ['id', 'created_at', 'updated_at']) => {
  return data.map(item => {
    const formatted = {}
    Object.keys(item).forEach(key => {
      if (!fieldsToExclude.includes(key)) {
        // Convert snake_case to Title Case
        const displayKey = key
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
        formatted[displayKey] = item[key]
      }
    })
    return formatted
  })
}

// Convert JSON to print-friendly format
export const printData = (data, title = 'Report') => {
  const printWindow = window.open('', '', 'height=600,width=800')
  let content = `<h2>${title}</h2><table border="1" cellpadding="5">`

  if (data.length > 0) {
    // Headers
    content += '<tr>'
    Object.keys(data[0]).forEach(key => {
      content += `<th>${key}</th>`
    })
    content += '</tr>'

    // Data rows
    data.forEach(row => {
      content += '<tr>'
      Object.values(row).forEach(value => {
        content += `<td>${value || '-'}</td>`
      })
      content += '</tr>'
    })
  }

  content += '</table>'
  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          table { border-collapse: collapse; width: 100%; }
          th { background: #2dd4bf; color: white; padding: 10px; text-align: left; }
          td { padding: 8px; border-bottom: 1px solid #ddd; }
          tr:hover { background: #f5f5f5; }
        </style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.print()
}
