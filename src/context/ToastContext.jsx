import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import Toast from '../components/Toast.jsx'

const ToastContext = createContext(null)

/**
 * Global toast notification provider rendering a single <Toast /> instance
 * so pages never duplicate toast state or markup.
 */
export function ToastProvider({ children }) {
  const [message, setMessage] = useState('')

  const showToast = useCallback((nextMessage) => {
    if (!nextMessage) return
    setMessage(String(nextMessage))
  }, [])

  const clearToast = useCallback(() => {
    setMessage('')
  }, [])

  const value = useMemo(
    () => ({ showToast, clearToast, message }),
    [showToast, clearToast, message],
  )

  return (
    <ToastContext value={value}>
      {children}
      <Toast message={message} onDone={clearToast} />
    </ToastContext>
  )
}

/**
 * Access the global toast controller.
 * Falls back safely with a dev warning if rendered outside <ToastProvider>.
 */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    if (import.meta.env?.DEV) {
      console.warn('useToast() was called outside <ToastProvider>. Rendering no-op fallback.')
    }
    return {
      showToast: () => {},
      clearToast: () => {},
      message: '',
    }
  }
  return ctx
}
