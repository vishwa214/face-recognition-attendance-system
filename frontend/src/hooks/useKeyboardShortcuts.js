import { useEffect } from 'react'

export function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const handlers = shortcuts[e.key]
      if (handlers) {
        e.preventDefault()
        handlers.forEach(handler => handler())
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts])
}

// Predefined shortcuts
export const SHORTCUTS = {
  ESC: 'Escape',
  ENTER: 'Enter',
  CTRL_S: 'Control+s',
  CTRL_F: 'Control+f',
}
