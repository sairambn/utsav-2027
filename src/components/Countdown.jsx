import { useEffect, useState } from 'react'
import { LotusMark } from './Ornament.jsx'

export default function Countdown({ date, label }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!date) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [date])

  if (!date) {
    return (
      <div className="countdown-dock">
        <p className="soon">Coming Soon</p>
      </div>
    )
  }

  const target = Date.parse(date)
  if (Number.isNaN(target)) return null

  const totalSeconds = Math.max(0, Math.floor((target - now) / 1000))

  if (totalSeconds === 0) {
    return (
      <div className="countdown-dock">
        {label && <p className="countdown-label"><LotusMark size={14} /> {label}</p>}
        <p className="soon">The Show Is On</p>
      </div>
    )
  }

  const parts = [
    ['Days', Math.floor(totalSeconds / 86400)],
    ['Hours', Math.floor(totalSeconds / 3600) % 24],
    ['Minutes', Math.floor(totalSeconds / 60) % 60],
    ['Seconds', totalSeconds % 60],
  ]

  return (
    <div className="countdown-dock" aria-label={`Countdown to ${label || 'event'}`}>
      {label && (
        <p className="countdown-label">
          <LotusMark size={14} />
          <span>{label}</span>
          <LotusMark size={14} />
        </p>
      )}
      <div className="countdown" role="timer" aria-live="off">
        {parts.map(([unit, value]) => (
          <div key={unit}>
            <strong>{String(value).padStart(2, '0')}</strong>
            <span>{unit}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
