import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useScrollThreshold } from '../hooks/useScrollThreshold.js'
import college from '../assets/logo-college.webp'
import educity from '../assets/logo-educity.webp'
import sac from '../assets/logo-sac.webp'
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
  const menuBtnRef = useRef(null)
  const navRef = useRef(null)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const main = document.getElementById('main')
    const footer = document.querySelector('.footer')
    main?.setAttribute('inert', '')
    footer?.setAttribute('inert', '')
    const firstLink = navRef.current?.querySelector('a')
    firstLink?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      main?.removeAttribute('inert')
      footer?.removeAttribute('inert')
    }
  }, [open])

  const closeMenu = () => {
    setOpen(false)
    menuBtnRef.current?.focus()
  }

  return (
    <>
      <header className={`header${scrolled ? ' scrolled' : ''}`}>
        <div className="header-inner">
          <Link to="/" className="logos" aria-label={`${EVENT.officialName} home`}>
            <img src={college} alt="Jeppiaar Engineering College" width="150" height="44" />
            <span className="logo-sep" aria-hidden="true" />
            <img src={educity} alt="Jeppiaar Educity" className="educity-logo" width="35" height="44" />
            <span className="logo-sep" aria-hidden="true" />
            <img src={sac} alt="Student Affairs Council" width="39" height="44" />
          </Link>
          <button
            ref={menuBtnRef}
            type="button"
            className="menu"
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <nav ref={navRef} id="nav" className={open ? 'open' : ''} aria-label="Main">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'}>
                {label}
              </NavLink>
            ))}
            <Link to="/register" className="btn small" onClick={() => setOpen(false)}>
              Register
            </Link>
            <span className="nav-mobile-meta">
              {EVENT.officialName} · {EVENT.dateLabel}
            </span>
          </nav>
        </div>
      </header>
      {open && (
        <div
          className="nav-scrim no-print"
          aria-hidden="true"
          onClick={closeMenu}
        />
      )}
    </>
  )
}
