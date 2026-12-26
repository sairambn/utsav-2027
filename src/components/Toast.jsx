import { useEffect } from 'react'
import { LotusMark } from './Ornament.jsx'

/** Sleek obsidian-and-gold transient toast notification pill. */
export default function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return undefined
    const id = setTimeout(() => onDone?.(), 2600)
    return () => clearTimeout(id)
  }, [message, onDone])

  if (!message) return null
  return (
    <div className="toast no-print" role="status" aria-live="polite">
      <LotusMark size={14} className="ribbon-lotus" />
      <span>{message}</span>
    </div>
  )
}
