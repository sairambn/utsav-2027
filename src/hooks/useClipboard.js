import { useCallback, useEffect, useRef, useState } from 'react'
import { useToast } from '../context/ToastContext.jsx'

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function useClipboard(resetMs = 2000) {
  const [copiedKey, setCopiedKey] = useState('')
  const timerRef = useRef(null)
  const { showToast } = useToast()

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const copy = useCallback(async (text, successMsg, errorMsg, key = 'default') => {
    let ok = false
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text)
        ok = true
      } catch {
        ok = fallbackCopy(text)
      }
    } else {
      ok = fallbackCopy(text)
    }

    if (ok) {
      setCopiedKey(key)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopiedKey(''), resetMs)
      if (successMsg) showToast(successMsg)
    } else if (errorMsg) {
      showToast(errorMsg)
    }
    return ok
  }, [resetMs, showToast])

  return { copy, copied: Boolean(copiedKey), copiedKey }
}
