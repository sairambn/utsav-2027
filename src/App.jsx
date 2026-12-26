import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Petals from './components/Petals.jsx'
import StickyCTA from './components/StickyCTA.jsx'
import { ScrollProgress } from './components/Ornament.jsx'
import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Schedule from './pages/Schedule.jsx'
import Register from './pages/Register.jsx'
import Gallery from './pages/Gallery.jsx'
import Contact from './pages/Contact.jsx'
import Admin from './pages/Admin.jsx'
import NotFound from './pages/NotFound.jsx'
import { EVENT } from './data/event.js'

const PAGES = [
  ['/', Home, 'Ramp Walk'],
  ['/categories', Categories, 'Categories & Rules'],
  ['/schedule', Schedule, 'Schedule'],
  ['/register', Register, 'Register'],
  ['/gallery', Gallery, 'Gallery'],
  ['/contact', Contact, 'FAQ & Contact'],
  ['/admin', Admin, 'Organisers'],
]

export default function App() {
  const { pathname } = useLocation()
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    const page = PAGES.find(([path]) => path === pathname)
    document.title = `${EVENT.officialName} | ${page ? page[2] : 'Page not found'}`
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <ScrollProgress />
      <button type="button" className="skip" onClick={() => document.getElementById('main')?.focus()}>
        Skip to content
      </button>
      <Petals />
      <Header />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-transition">
          <Routes>
            {PAGES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <Footer />
      <StickyCTA />
      {showTop && (
        <button
          type="button"
          className="to-top no-print"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          ↑
        </button>
      )}
    </>
  )
}
