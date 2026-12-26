import { useEffect } from 'react'

/**
 * Sets --t (0 -> 1) on an element as it scrolls through the viewport.
 * Under reduced motion, leaves --t at 1 so progress threads appear complete.
 */
export function useScrollLink(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) {
      el.style.setProperty('--t', '1')
      return undefined
    }

    let raf = 0
    const update = () => {
      raf = 0
      if (mq.matches) {
        el.style.setProperty('--t', '1')
        return
      }
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const total = vh + rect.height
      const progress = total > 0 ? Math.min(1, Math.max(0, (vh - rect.top) / total)) : 1
      el.style.setProperty('--t', progress.toFixed(4))
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    mq.addEventListener?.('change', update)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mq.removeEventListener?.('change', update)
    }
  }, [ref])
}
