import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useScrollThreshold } from '../hooks/useScrollThreshold.js'
import college from '../assets/logo-college.png'
import educity from '../assets/logo-educity.png'
import sac from '../assets/logo-sac.png'
import { EVENT } from '../data/event.js'

const LINKS = [
  ['/', 'Home'],
  ['/categories', 'Categories'],
  ['/schedule', 'Schedule'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrollThreshold(18)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  return (
    <>
      <header className={`header${scrolled ? ' scrolled' : ''}`}>
        <Link to="/" className="logos" aria-label={`${EVENT.officialName} home`}>
          <img src={college} alt="Jeppiaar Engineering College" />
          <span className="logo-sep" aria-hidden="true" />
          <img src={educity} alt="Jeppiaar Educity" className="educity-logo" />
          <span className="logo-sep" aria-hidden="true" />
          <img src={sac} alt="Student Affairs Council" />
        </Link>
        <button
          type="button"
          className="menu"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close ✕' : 'Menu ☰'}
        </button>
        <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
          {LINKS.map(([to, label], i) => (
            <NavLink key={to} to={to} end={to === '/'} style={{ '--i': i }}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/register" className="btn small" style={{ '--i': LINKS.length }}>
            Register
          </NavLink>
          <span className="nav-mobile-meta">
            {EVENT.officialName} · {EVENT.dateLabel}
          </span>
        </nav>
      </header>
      {open && (
        <div
          className="nav-scrim no-print"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  )
}
