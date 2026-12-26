import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../context/ToastContext.jsx'

/**
 * Reusable clipboard hook with optional toast notification and leak-free
 * timeout cleanup on unmount or rapid repeated copies.
 */
export function useClipboard(resetDelay = 2000) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const copy = useCallback(async (text, successMessage = '', errorMessage = 'Could not copy automatically.') => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (successMessage) showToast(successMessage)
      timerRef.current = setTimeout(() => {
        setCopied(false)
        timerRef.current = null
      }, resetDelay)
      return true
    } catch {
      setCopied(false)
      if (successMessage && errorMessage) showToast(errorMessage)
      return false
    }
  }, [resetDelay, showToast])

  return { copy, copied }
}
