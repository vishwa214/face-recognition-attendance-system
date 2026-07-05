import { useEffect, useRef, useState } from 'react'

// Enhanced keyboard navigation hook
export const useKeyboardNavigation = (items = [], onSelect = null) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!containerRef.current) return

      switch (e.key) {
        case 'ArrowUp':
        case 'ArrowLeft':
          e.preventDefault()
          setSelectedIndex(prev => (prev > 0 ? prev - 1 : items.length - 1))
          break
        case 'ArrowDown':
        case 'ArrowRight':
          e.preventDefault()
          setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : 0))
          break
        case 'Enter':
          e.preventDefault()
          if (onSelect) onSelect(items[selectedIndex])
          break
        case 'Home':
          e.preventDefault()
          setSelectedIndex(0)
          break
        case 'End':
          e.preventDefault()
          setSelectedIndex(items.length - 1)
          break
      }
    }

    if (containerRef.current) {
      containerRef.current.addEventListener('keydown', handleKeyDown)
      return () => containerRef.current.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedIndex, items, onSelect])

  return { selectedIndex, setSelectedIndex, containerRef }
}

// Accessibility utility functions
export const useA11y = () => {
  return {
    // Announce changes to screen readers
    announce: (message, priority = 'polite') => {
      const announcement = document.createElement('div')
      announcement.setAttribute('role', 'status')
      announcement.setAttribute('aria-live', priority)
      announcement.setAttribute('aria-atomic', 'true')
      announcement.className = 'sr-only'
      announcement.textContent = message
      document.body.appendChild(announcement)

      setTimeout(() => document.body.removeChild(announcement), 1000)
    },

    // Generate unique IDs for accessibility
    generateId: (prefix = 'id') => `${prefix}-${Math.random().toString(36).substr(2, 9)}`,

    // Focus management
    focus: (element) => {
      if (element) {
        element.focus()
        if (typeof element.scrollIntoView === 'function') {
          element.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
      }
    },

    // Trap focus within modal
    trapFocus: (modalRef) => {
      const handleKeyDown = (e) => {
        if (e.key !== 'Tab') return

        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )

        if (focusableElements.length === 0) return

        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]
        const activeElement = document.activeElement

        if (e.shiftKey) {
          if (activeElement === firstElement) {
            e.preventDefault()
            lastElement.focus()
          }
        } else {
          if (activeElement === lastElement) {
            e.preventDefault()
            firstElement.focus()
          }
        }
      }

      modalRef.current?.addEventListener('keydown', handleKeyDown)
      return () => modalRef.current?.removeEventListener('keydown', handleKeyDown)
    }
  }
}

// Reduced motion preference check
export const usePrefersReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e) => setPrefersReducedMotion(e.matches)
    mediaQuery.addListener(handleChange)

    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return prefersReducedMotion
}

// High contrast mode detection
export const usePrefersHighContrast = () => {
  const [prefersHighContrast, setPrefersHighContrast] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: more)')
    setPrefersHighContrast(mediaQuery.matches)

    const handleChange = (e) => setPrefersHighContrast(e.matches)
    mediaQuery.addListener(handleChange)

    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return prefersHighContrast
}

// Color scheme preference
export const useColorSchemePreference = () => {
  const [colorScheme, setColorScheme] = useState('dark')

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    setColorScheme(mediaQuery.matches ? 'light' : 'dark')

    const handleChange = (e) => setColorScheme(e.matches ? 'light' : 'dark')
    mediaQuery.addListener(handleChange)

    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return colorScheme
}

// CSS for screen reader only content
export const srOnlyStyles = `
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

/* Ensure focus is visible for keyboard navigation */
:focus-visible {
  outline: 2px solid #2dd4bf;
  outline-offset: 2px;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid #2dd4bf;
  outline-offset: 2px;
}
`
