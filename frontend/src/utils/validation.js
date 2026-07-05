// Form validation utilities
export const validators = {
  email: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email) ? null : 'Invalid email address'
  },

  password: (password) => {
    if (password.length < 6) return 'Password must be at least 6 characters'
    if (!/[A-Z]/.test(password)) return 'Password must contain uppercase letter'
    if (!/[0-9]/.test(password)) return 'Password must contain number'
    return null
  },

  studentId: (id) => {
    if (!id.trim()) return 'Student ID is required'
    if (id.length < 3) return 'Student ID must be at least 3 characters'
    return null
  },

  fullName: (name) => {
    if (!name.trim()) return 'Full name is required'
    if (name.trim().length < 2) return 'Name must be at least 2 characters'
    if (!/^[a-zA-Z\s'-]+$/.test(name)) return 'Name can only contain letters, spaces, hyphens, and apostrophes'
    return null
  },

  branch: (branch) => {
    const validBranches = ['CSE', 'EE', 'ECE', 'AIML']
    return validBranches.includes(branch) ? null : 'Invalid branch selected'
  },

  year: (year) => {
    const validYears = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2']
    return validYears.includes(year) ? null : 'Invalid year selected'
  },

  phoneNumber: (phone) => {
    const regex = /^[0-9\-\+\(\)\s]{10,}$/
    return regex.test(phone.replace(/\s/g, '')) ? null : 'Invalid phone number'
  },

  department: (dept) => {
    return dept.trim() ? null : 'Department is required'
  },

  subjectCode: (code) => {
    if (!code.trim()) return 'Subject code is required'
    if (code.length < 2) return 'Code must be at least 2 characters'
    return null
  },

  subjectTitle: (title) => {
    if (!title.trim()) return 'Subject title is required'
    if (title.length < 3) return 'Title must be at least 3 characters'
    return null
  }
}

// Batch validation
export const validateForm = (formData, schema) => {
  const errors = {}
  Object.keys(schema).forEach(field => {
    const validator = schema[field]
    const error = validator(formData[field])
    if (error) errors[field] = error
  })
  return errors
}

// Check for duplicates (client-side preview)
export const checkDuplicate = (value, existingValues) => {
  return existingValues.some(v => v.toLowerCase() === value.toLowerCase())
}

// Sanitize input
export const sanitizeInput = (input) => {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 255) // Max 255 chars
}
