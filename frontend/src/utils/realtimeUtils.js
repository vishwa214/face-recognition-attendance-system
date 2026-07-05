import { useEffect, useRef, useState, useCallback } from 'react'

// WebSocket-based real-time connection
export class RealtimeConnection {
  constructor(url, options = {}) {
    this.url = url
    this.options = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 10,
      ...options
    }
    this.ws = null
    this.reconnectAttempts = 0
    this.listeners = new Map()
    this.isConnected = false
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url)

      this.ws.onopen = () => {
        this.isConnected = true
        this.reconnectAttempts = 0
        this.emit('connected')
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.emit('message', data)
          // Emit type-specific events
          if (data.type) {
            this.emit(data.type, data)
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.emit('error', error)
      }

      this.ws.onclose = () => {
        this.isConnected = false
        this.emit('disconnected')
        this.attemptReconnect()
      }
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error)
      this.attemptReconnect()
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.options.maxReconnectAttempts) {
      this.reconnectAttempts++
      setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.options.maxReconnectAttempts})`)
        this.connect()
      }, this.options.reconnectInterval)
    }
  }

  send(data) {
    if (this.isConnected && this.ws) {
      this.ws.send(JSON.stringify(data))
    } else {
      console.warn('WebSocket not connected')
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) callbacks.splice(index, 1)
    }
  }

  off(event, callback) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) callbacks.splice(index, 1)
    }
  }

  emit(event, data) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.isConnected = false
    }
  }
}

// Polling-based fallback for real-time updates
export class PollingConnection {
  constructor(endpoint, interval = 5000, options = {}) {
    this.endpoint = endpoint
    this.interval = interval
    this.options = options
    this.pollTimer = null
    this.listeners = new Map()
    this.isActive = false
  }

  start() {
    this.isActive = true
    this.poll()
  }

  async poll() {
    try {
      const response = await fetch(this.endpoint, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('attendance_token')}`
        }
      })

      if (!response.ok) throw new Error('Polling failed')

      const data = await response.json()
      this.emit('message', data)
      if (data.type) {
        this.emit(data.type, data)
      }
    } catch (error) {
      console.error('Polling error:', error)
      this.emit('error', error)
    }

    if (this.isActive) {
      this.pollTimer = setTimeout(() => this.poll(), this.interval)
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)

    return () => {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) callbacks.splice(index, 1)
    }
  }

  emit(event, data) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }

  stop() {
    this.isActive = false
    if (this.pollTimer) {
      clearTimeout(this.pollTimer)
    }
  }
}

// React hook for real-time updates
export const useRealtime = (endpoint, options = {}) => {
  const connectionRef = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState(null)

  useEffect(() => {
    // Use WebSocket if available, fallback to polling
    const useWebSocket = options.forcePolling !== true && window.WebSocket
    
    if (useWebSocket) {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.host}/ws${endpoint}`
      
      connectionRef.current = new RealtimeConnection(wsUrl, options)
      connectionRef.current.on('connected', () => setIsConnected(true))
      connectionRef.current.on('disconnected', () => setIsConnected(false))
      connectionRef.current.on('message', setLastMessage)
      
      connectionRef.current.connect()
    } else {
      connectionRef.current = new PollingConnection(endpoint, options.pollingInterval || 5000, options)
      connectionRef.current.on('message', setLastMessage)
      connectionRef.current.start()
      setIsConnected(true)
    }

    return () => {
      if (connectionRef.current) {
        if (connectionRef.current instanceof RealtimeConnection) {
          connectionRef.current.disconnect()
        } else {
          connectionRef.current.stop()
        }
      }
    }
  }, [endpoint, options])

  const subscribe = useCallback((event, callback) => {
    if (connectionRef.current) {
      return connectionRef.current.on(event, callback)
    }
  }, [])

  const send = useCallback((data) => {
    if (connectionRef.current instanceof RealtimeConnection) {
      connectionRef.current.send(data)
    }
  }, [])

  return {
    isConnected,
    lastMessage,
    subscribe,
    send
  }
}

// Helper to create real-time event handlers
export const createRealtimeHandlers = (connection) => ({
  onAttendanceMarked: (handler) =>
    connection.on('attendance_marked', handler),
  
  onAttendanceMissed: (handler) =>
    connection.on('attendance_missed', handler),
  
  onStudentAdded: (handler) =>
    connection.on('student_added', handler),
  
  onStatusUpdate: (handler) =>
    connection.on('status_update', handler)
})
