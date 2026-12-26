import { useEffect, useState } from 'react'

export default function Countdown({ date, label }) {
  const [now, setNow] = useState(() => Date.now())
  const target = date ? Date.parse(date) : Number.NaN
  const finished = !Number.isNaN(target) && now >= target

  useEffect(() => {
    if (!date || Number.isNaN(target) || finished) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [date, target, finished])

  if (!date) {
    return (
      <div className="countdown-dock">
        <p className="soon">Coming Soon</p>
      </div>
    )
  }

  if (Number.isNaN(target)) return null

  const totalSeconds = Math.max(0, Math.floor((target - now) / 1000))
  if (totalSeconds === 0) {
    const concluded = now >= target + 86_400_000
    return (
      <div className="countdown-dock">
        <p className="soon">{concluded ? 'Thank You for Celebrating With Us' : 'The Show Is On'}</p>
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
    <div className="countdown-dock">
      {label && <p className="countdown-label">{label}</p>}
      <div className="countdown" role="timer" aria-live="off" aria-label={label || 'Countdown to event'}>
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
