import { useRef } from 'react'

/** Card wrapper with a subtle 60fps pointer-tracking golden spotlight sheen. */
export default function SpotlightCard({ as: Tag = 'article', className = '', children, ...rest }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <Tag
      ref={ref}
      className={`spotlight-card${className ? ` ${className}` : ''}`}
      onMouseMove={onMove}
      {...rest}
    >
      {children}
    </Tag>
  )
}
