import { useState, useEffect, useRef } from 'react'

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const notificationRef = useRef(null)

  // Add a new notification
  const addNotification = (message, type = 'info', duration = 5000) => {
    const id = Date.now()
    const notification = { id, message, type, timestamp: new Date() }

    setNotifications(prev => [notification, ...prev])

    if (duration > 0) {
      setTimeout(() => removeNotification(id), duration)
    }

    return id
  }

  // Remove notification
  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  // Close all notifications
  const clearAll = () => {
    setNotifications([])
  }

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const unreadCount = notifications.length

  return (
    <>
      {/* Floating Toast Notifications */}
      <div className="toast-container">
        {notifications.slice(0, 3).map(notification => (
          <div
            key={notification.id}
            className={`toast-notification toast-${notification.type}`}
          >
            <div className="toast-content">
              <span className="toast-icon">
                {notification.type === 'success' && '✓'}
                {notification.type === 'error' && '✕'}
                {notification.type === 'warning' && '⚠'}
                {notification.type === 'info' && 'ℹ'}
              </span>
              <span className="toast-message">{notification.message}</span>
            </div>
            <button
              className="toast-close"
              onClick={() => removeNotification(notification.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Notification Bell Icon */}
      <div ref={notificationRef} className="notification-bell">
        <button
          className="bell-button"
          onClick={() => setIsOpen(!isOpen)}
          title="Notifications"
        >
          🔔
          {unreadCount > 0 && <span className="bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </button>

        {/* Notification Dropdown */}
        {isOpen && (
          <div className="notification-dropdown">
            <div className="notification-header">
              <h3>Notifications</h3>
              {unreadCount > 0 && (
                <button className="clear-btn" onClick={clearAll}>
                  Clear All
                </button>
              )}
            </div>

            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <span style={{ fontSize: '2rem' }}>📭</span>
                  <p>No notifications</p>
                </div>
              ) : (
                notifications.map(notification => (
                  <div
                    key={notification.id}
                    className={`notification-item notification-${notification.type}`}
                  >
                    <span className="notification-icon">
                      {notification.type === 'success' && '✓'}
                      {notification.type === 'error' && '✕'}
                      {notification.type === 'warning' && '⚠'}
                      {notification.type === 'info' && 'ℹ'}
                    </span>
                    <div className="notification-body">
                      <p className="notification-message">{notification.message}</p>
                      <span className="notification-time">
                        {formatTime(notification.timestamp)}
                      </span>
                    </div>
                    <button
                      className="notification-dismiss"
                      onClick={() => removeNotification(notification.id)}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Expose addNotification for external use */}
      {window.__notificationCenter && (window.__notificationCenter.add = addNotification)}
    </>
  )
}

export function useNotification() {
  return (message, type = 'info', duration = 5000) => {
    if (window.__notificationCenter) {
      window.__notificationCenter.add(message, type, duration)
    } else {
      console.warn('NotificationCenter not mounted')
    }
  }
}

// Helper function to format time
function formatTime(timestamp) {
  const now = new Date()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return timestamp.toLocaleDateString()
}

// Styles for toast notifications
const styles = `
.toast-container {
  position: fixed;
  top: 2rem;
  right: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  z-index: 10000;
  pointer-events: none;
}

.toast-notification {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  min-width: 300px;
  max-width: 400px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  animation: slideIn 0.3s ease-out;
  pointer-events: auto;
}

.toast-notification.toast-success {
  background: rgba(34, 197, 94, 0.95);
  color: white;
  border: 1px solid rgba(34, 197, 94, 0.5);
}

.toast-notification.toast-error {
  background: rgba(239, 68, 68, 0.95);
  color: white;
  border: 1px solid rgba(239, 68, 68, 0.5);
}

.toast-notification.toast-warning {
  background: rgba(249, 115, 22, 0.95);
  color: white;
  border: 1px solid rgba(249, 115, 22, 0.5);
}

.toast-notification.toast-info {
  background: rgba(59, 130, 246, 0.95);
  color: white;
  border: 1px solid rgba(59, 130, 246, 0.5);
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.toast-icon {
  font-size: 1.25rem;
  font-weight: 700;
}

.toast-message {
  font-size: 0.9rem;
  line-height: 1.4;
}

.toast-close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 1rem;
  padding: 0 0 0 1rem;
  margin-left: 1rem;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.toast-close:hover {
  opacity: 1;
}

@keyframes slideIn {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 640px) {
  .toast-container {
    top: 1rem;
    right: 1rem;
    left: 1rem;
  }

  .toast-notification {
    min-width: auto;
    max-width: none;
  }
}
`
