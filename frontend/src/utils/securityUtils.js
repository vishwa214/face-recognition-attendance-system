// Rate Limiting Utility
export class RateLimiter {
  constructor(maxRequests = 10, timeWindowMs = 60000) {
    this.maxRequests = maxRequests
    this.timeWindowMs = timeWindowMs
    this.requests = {}
  }

  isAllowed(key) {
    const now = Date.now()
    if (!this.requests[key]) {
      this.requests[key] = []
    }

    // Clean old requests
    this.requests[key] = this.requests[key].filter(time => now - time < this.timeWindowMs)

    if (this.requests[key].length < this.maxRequests) {
      this.requests[key].push(now)
      return true
    }

    return false
  }

  getRemainingRequests(key) {
    const now = Date.now()
    if (!this.requests[key]) return this.maxRequests

    this.requests[key] = this.requests[key].filter(time => now - time < this.timeWindowMs)
    return Math.max(0, this.maxRequests - this.requests[key].length)
  }

  getRetryAfter(key) {
    if (!this.requests[key] || this.requests[key].length === 0) return 0

    const oldestRequest = this.requests[key][0]
    const retryTime = oldestRequest + this.timeWindowMs - Date.now()
    return Math.max(0, retryTime)
  }

  reset(key) {
    if (key) {
      delete this.requests[key]
    } else {
      this.requests = {}
    }
  }
}

// Request deduplication
export class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map()
  }

  async deduplicate(key, requestFn) {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key)
    })

    this.pendingRequests.set(key, promise)
    return promise
  }

  clear(key) {
    if (key) {
      this.pendingRequests.delete(key)
    } else {
      this.pendingRequests.clear()
    }
  }
}

// Audit Logging
export class AuditLogger {
  constructor() {
    this.logs = []
    this.maxLogs = 1000
  }

  log(action, details = {}, severity = 'info') {
    const entry = {
      timestamp: new Date(),
      action,
      details,
      severity,
      userAgent: navigator.userAgent,
      url: window.location.href
    }

    this.logs.push(entry)

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }

    // Send to server if critical
    if (severity === 'critical') {
      this.sendToServer(entry)
    }

    return entry
  }

  async sendToServer(entry) {
    try {
      await fetch('/api/audit-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      })
    } catch (error) {
      console.error('Failed to send audit log:', error)
    }
  }

  getLogs(filter = {}) {
    let filtered = this.logs

    if (filter.action) {
      filtered = filtered.filter(log => log.action === filter.action)
    }
    if (filter.severity) {
      filtered = filtered.filter(log => log.severity === filter.severity)
    }
    if (filter.startTime && filter.endTime) {
      filtered = filtered.filter(log => {
        const time = log.timestamp.getTime()
        return time >= filter.startTime && time <= filter.endTime
      })
    }

    return filtered
  }

  export(format = 'json') {
    if (format === 'csv') {
      return this.logsToCSV()
    }
    return JSON.stringify(this.logs, null, 2)
  }

  logsToCSV() {
    const headers = ['Timestamp', 'Action', 'Severity', 'Details']
    const rows = this.logs.map(log => [
      log.timestamp.toISOString(),
      log.action,
      log.severity,
      JSON.stringify(log.details)
    ])

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    return csv
  }

  clear() {
    this.logs = []
  }
}

// Create singleton instances
export const rateLimiter = new RateLimiter(10, 60000) // 10 requests per minute
export const requestDeduplicator = new RequestDeduplicator()
export const auditLogger = new AuditLogger()

// Hook for React components
export const useRateLimit = (key, maxRequests = 5, timeWindowMs = 60000) => {
  const limiter = new RateLimiter(maxRequests, timeWindowMs)

  return {
    isAllowed: () => limiter.isAllowed(key),
    getRemainingRequests: () => limiter.getRemainingRequests(key),
    getRetryAfter: () => limiter.getRetryAfter(key),
    reset: () => limiter.reset(key)
  }
}
