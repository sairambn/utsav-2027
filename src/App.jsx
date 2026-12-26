import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import StickyCTA from './components/StickyCTA.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { ScrollProgress } from './components/Ornament.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { useScrollThreshold } from './hooks/useScrollThreshold.js'
import { EVENT } from './data/event.js'

import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Schedule from './pages/Schedule.jsx'
import Poster from './pages/Gallery.jsx'
import Register from './pages/Register.jsx'
import Contact from './pages/Contact.jsx'
import NotFound from './pages/NotFound.jsx'

const PAGES = [
  ['/', Home, 'Ramp Walk'],
  ['/categories', Categories, 'Fees & Rules'],
  ['/schedule', Schedule, 'Schedule'],
  ['/poster', Poster, 'Official Poster'],
  ['/gallery', Poster, 'Official Poster'],
  ['/register', Register, 'Register'],
  ['/contact', Contact, 'FAQ & Contact'],
]

export default function App() {
  const { pathname } = useLocation()
  const showTop = useScrollThreshold(420)

  useEffect(() => {
    window.scrollTo(0, 0)
    const page = PAGES.find(([path]) => path === pathname)
    document.title = `${EVENT.officialName} | ${page ? page[2] : 'Page not found'}`
  }, [pathname])

  return (
    <ToastProvider>
      <ScrollProgress />
      <button type="button" className="skip" onClick={() => document.getElementById('main')?.focus()}>
        Skip to content
      </button>
      <Header />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-transition">
          <ErrorBoundary resetKey={pathname}>
            <Routes>
              {PAGES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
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
    </ToastProvider>
  )
}
