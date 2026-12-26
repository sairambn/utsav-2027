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

/** Branded minimal lotus mark for footer and headings. */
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

/** Category emblem icon used cleanly in Register & pass headers. */
export function CategoryIcon({ id, size = 20 }) {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.7', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  switch (id) {
    case 'mr-ms-utsav':
      return <svg {...props}><path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z" /><path d="M5 21h14" /></svg>
    case 'traditional-ramp-walk':
      return <svg {...props}><path d="M12 3l2.2 5.4L20 10.6l-4.6 3.5L16.8 20 12 16.8 7.2 20l1.4-5.9L4 10.6l5.8-2.2L12 3z" /></svg>
    case 'ethnic-fashion-show':
      return <svg {...props}><path d="M12 2l3 7h7l-5.5 4.2L18.5 21 12 16.6 5.5 21l2-7.8L2 9h7l3-7z" /></svg>
    case 'best-traditional-couple':
      return <svg {...props}><circle cx="9" cy="8" r="3" /><circle cx="15" cy="8" r="3" /><path d="M3 19c0-3 2.5-5 6-5 1.1 0 2.1.2 3 .6.9-.4 1.9-.6 3-.6 3.5 0 6 2 6 5" /></svg>
    case 'cultural-costume':
      return <svg {...props}><path d="M12 3c-2.5 4-4 7-4 10a4 4 0 0 0 8 0c0-3-1.5-6-4-10z" /><path d="M4 17c3 1 5 2 8 4 3-2 5-3 8-4" /></svg>
    default:
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h18" /></svg>
  }
}
