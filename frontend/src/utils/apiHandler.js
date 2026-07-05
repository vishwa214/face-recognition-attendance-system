// API configuration with error handling
const API_BASE_URL = 'http://localhost:8000'

// Error interceptor
export const handleApiError = (error) => {
  console.error('API Error:', error)

  if (!error.response) {
    return {
      status: 0,
      message: 'Network error. Please check your connection.',
      type: 'network'
    }
  }

  const { status, data } = error.response

  switch (status) {
    case 400:
      return {
        status: 400,
        message: data?.detail || 'Invalid request. Please check your input.',
        type: 'validation',
        details: data?.detail
      }

    case 401:
      // Clear auth and redirect to login
      localStorage.removeItem('attendance_token')
      localStorage.removeItem('attendance_role')
      window.location.href = '/login'
      return {
        status: 401,
        message: 'Session expired. Please login again.',
        type: 'auth'
      }

    case 403:
      return {
        status: 403,
        message: 'You do not have permission to perform this action.',
        type: 'permission'
      }

    case 404:
      return {
        status: 404,
        message: 'Resource not found.',
        type: 'notfound'
      }

    case 409:
      return {
        status: 409,
        message: data?.detail || 'This record already exists.',
        type: 'conflict'
      }

    case 422:
      return {
        status: 422,
        message: 'Validation failed. Please check your input.',
        type: 'validation',
        details: data?.detail
      }

    case 429:
      return {
        status: 429,
        message: 'Too many requests. Please wait a moment and try again.',
        type: 'ratelimit'
      }

    case 500:
      return {
        status: 500,
        message: 'Server error. Please try again later.',
        type: 'server'
      }

    case 503:
      return {
        status: 503,
        message: 'Server is temporarily unavailable. Please try again later.',
        type: 'server'
      }

    default:
      return {
        status: status,
        message: data?.detail || 'An error occurred. Please try again.',
        type: 'unknown'
      }
  }
}

// API wrapper with error handling
export const apiCall = async (method, endpoint, data = null) => {
  try {
    const token = localStorage.getItem('attendance_token')
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }

    const config = {
      method,
      headers,
      url: `${API_BASE_URL}${endpoint}`
    }

    let response
    if (method === 'GET' || method === 'DELETE') {
      response = await fetch(config.url, { method, headers })
    } else {
      config.body = JSON.stringify(data)
      response = await fetch(config.url, config)
    }

    if (!response.ok) {
      const errorData = await response.json()
      throw {
        response: {
          status: response.status,
          data: errorData
        }
      }
    }

    return await response.json()
  } catch (error) {
    throw handleApiError(error)
  }
}
