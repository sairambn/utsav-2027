import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Petals from './components/Petals.jsx'
import StickyCTA from './components/StickyCTA.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import PageLoader from './components/PageLoader.jsx'
import { ScrollProgress } from './components/Ornament.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { useScrollThreshold } from './hooks/useScrollThreshold.js'
import { EVENT } from './data/event.js'

const Home = lazy(() => import('./pages/Home.jsx'))
const Categories = lazy(() => import('./pages/Categories.jsx'))
const Schedule = lazy(() => import('./pages/Schedule.jsx'))
const Register = lazy(() => import('./pages/Register.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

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
      <Petals />
      <Header />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-transition">
          <ErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {PAGES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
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
