import { useEffect, useState } from 'react'

/**
 * Passive scroll listener returning whether window.scrollY exceeds threshold.
 * Set enabled=false to skip attaching a listener on routes that do not need it.
 */
export function useScrollThreshold(threshold = 0, enabled = true) {
  const [passed, setPassed] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setPassed(false)
      return undefined
    }
    const onScroll = () => setPassed(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold, enabled])

  return passed
}
