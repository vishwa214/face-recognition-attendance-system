import { handleApiError } from './apiHandler'

// Wrapper for API calls with proper error handling
export const makeApiCall = async (apiFunction, errorFallback = 'Operation failed') => {
  try {
    return await apiFunction()
  } catch (error) {
    const handledError = handleApiError(error)
    throw new Error(handledError.message || errorFallback)
  }
}

// Export utilities for checking error types
export const getErrorType = (message) => {
  if (message.includes('authentication') || message.includes('session')) return 'auth'
  if (message.includes('permission') || message.includes('unauthorized')) return 'permission'
  if (message.includes('invalid') || message.includes('required')) return 'validation'
  if (message.includes('not found')) return 'notfound'
  if (message.includes('network')) return 'network'
  return 'error'
}

// Retry mechanism for failed API calls
export const retryApiCall = async (apiFunction, maxRetries = 3, delay = 1000) => {
  let lastError
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiFunction()
    } catch (error) {
      lastError = error
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }
  throw lastError
}

// Batch API calls with error accumulation
export const batchApiCalls = async (apiFunctions) => {
  const results = []
  const errors = []

  for (let i = 0; i < apiFunctions.length; i++) {
    try {
      results[i] = await apiFunctions[i]()
    } catch (error) {
      errors.push({ index: i, error: error.message })
      results[i] = null
    }
  }

  return { results, errors, hasErrors: errors.length > 0 }
}
