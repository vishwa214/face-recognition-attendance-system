const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

function getAuthHeaders() {
  const token = localStorage.getItem('attendance_token')
  if (!token) {
    throw new Error('Authentication required. Please sign in again.')
  }
  return { Authorization: `Bearer ${token}` }
}

function getJsonHeaders() {
  return {
    ...getAuthHeaders(),
    'Content-Type': 'application/json',
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  console.log('API Request:', url)
  try {
    const response = await fetch(url, options)
    const text = await response.text()
    if (!response.ok) {
      let errorMessage = text || `Request failed with status ${response.status}`
      try {
        const json = JSON.parse(text || '{}')
        if (json.detail) {
          errorMessage = json.detail
        }
      } catch (_err) {
        // leave errorMessage as plain text
      }
      console.error('API Error:', response.status, errorMessage)
      if (response.status === 401) {
        localStorage.removeItem('attendance_token')
        localStorage.removeItem('attendance_role')
      }
      throw new Error(errorMessage)
    }
    return text ? JSON.parse(text) : {}
  } catch (err) {
    console.error('Fetch Error:', err.message)
    throw err
  }
}

export async function login(username, password) {
  const form = new URLSearchParams()
  form.append('username', username)
  form.append('password', password)
  return request('/auth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form,
  })
}

export async function fetchProfile(role) {
  const endpoint = role === 'student' ? '/student/me' : role === 'faculty' ? '/faculty/assignments' : '/admin/students'
  return request(endpoint, {
    headers: getAuthHeaders(),
  })
}

export async function getAttendance(role) {
  const endpoint = role === 'student' ? '/student/attendance' : role === 'faculty' ? '/faculty/reports' : '/attendance/report'
  return request(endpoint, {
    headers: getAuthHeaders(),
  })
}

export async function getAdminStudents() {
  return request('/admin/students', {
    headers: getAuthHeaders(),
  })
}

export async function getAdminFaculty() {
  return request('/admin/faculty', {
    headers: getAuthHeaders(),
  })
}

export async function getFacultyAssignments() {
  return request('/faculty/assignments', {
    headers: getAuthHeaders(),
  })
}

export async function getAdminDepartments() {
  return request('/admin/departments', {
    headers: getAuthHeaders(),
  })
}

export async function getAdminSubjects() {
  return request('/admin/subjects', {
    headers: getAuthHeaders(),
  })
}

export async function getAdminClasses() {
  return request('/admin/classes', {
    headers: getAuthHeaders(),
  })
}

export async function downloadAttendanceReport(params = {}) {
  const url = new URL(`${API_BASE}/attendance/export`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, value)
    }
  })
  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Download failed with status ${response.status}`)
  }
  const blob = await response.blob()
  const link = document.createElement('a')
  const downloadUrl = window.URL.createObjectURL(blob)
  link.href = downloadUrl
  link.download = 'attendance_report.xlsx'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(downloadUrl)
}

export async function createStudent(data) {
  return request('/admin/student', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function updateStudent(id, data) {
  return request(`/admin/student/${id}`, {
    method: 'PUT',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function deleteStudent(id) {
  return request(`/admin/student/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
}

export async function createFaculty(data) {
  return request('/admin/faculty', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function updateFaculty(id, data) {
  return request(`/admin/faculty/${id}`, {
    method: 'PUT',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function deleteFaculty(id) {
  return request(`/admin/faculty/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
}

export async function createDepartment(data) {
  return request('/admin/department', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function updateDepartment(id, data) {
  return request(`/admin/department/${id}`, {
    method: 'PUT',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function deleteDepartment(id) {
  return request(`/admin/department/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
}

export async function createSubject(data) {
  return request('/admin/subject', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function updateSubject(id, data) {
  return request(`/admin/subject/${id}`, {
    method: 'PUT',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function deleteSubject(id) {
  return request(`/admin/subject/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
}

export async function createClassSection(data) {
  return request('/admin/class', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function updateClassSection(id, data) {
  return request(`/admin/class/${id}`, {
    method: 'PUT',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function deleteClassSection(id) {
  return request(`/admin/class/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
}

export async function registerFace(data) {
  return request('/face/register', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}

export async function recognizeFace(data) {
  return request('/face/recognize', {
    method: 'POST',
    headers: getJsonHeaders(),
    body: JSON.stringify(data),
  })
}
