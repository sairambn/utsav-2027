import { useEffect, useState } from 'react'

/** Delicate gold progress hairline pinned to the top edge of the viewport. */
export function ScrollProgress() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      setPct(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="scroll-progress no-print" aria-hidden="true">
      <span style={{ transform: `scaleX(${pct})` }} />
    </div>
  )
}

/** Branded minimal lotus mark for footer, toast, and decorative dividers. */
export function LotusMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3c1.6 3 2.5 5.4 2.5 8 0 2-1.1 3.7-2.5 4.8-1.4-1.1-2.5-2.8-2.5-4.8 0-2.6.9-5 2.5-8z" />
      <path d="M6.4 8.2c2.1 1.4 3.5 3.2 4 5.4-.4 1.3-1.4 2.2-2.7 2.8-1.9-1.1-2.8-3-2.6-5.2.1-1.1.5-2.1 1.3-3z" opacity=".88" />
      <path d="M17.6 8.2c.8.9 1.2 1.9 1.3 3 .2 2.2-.7 4.1-2.6 5.2-1.3-.6-2.3-1.5-2.7-2.8.5-2.2 1.9-4 4-5.4z" opacity=".88" />
      <path d="M3 14.5c2 .3 3.7 1.1 5 2.4-.9.7-2.1 1.1-3.5 1.1-1-.8-1.5-2-1.5-3.5z" opacity=".7" />
      <path d="M21 14.5c0 1.5-.5 2.7-1.5 3.5-1.4 0-2.6-.4-3.5-1.1 1.3-1.3 3-2.1 5-2.4z" opacity=".7" />
    </svg>
  )
}
