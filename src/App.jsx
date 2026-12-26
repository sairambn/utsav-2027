import { useState } from 'react'
import Header from './components/Header.jsx'
import Lightbox from './components/Lightbox.jsx'
import RegisterLink from './components/RegisterLink.jsx'
import { ELIGIBILITY, POSTER_HD, REGISTRATION_FEES } from './data/event.js'
import poster from './assets/poster.webp'

export default function App() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Header />
      <main className="stage">
        <div className="layout">
          <button
            type="button"
            className="poster-frame"
            onClick={() => setOpen(true)}
            aria-label="Enlarge official poster"
          >
            <img
              src={poster}
              alt="UTSAV 2K27 Ramp Walk Official Poster"
              width="960"
              height="1732"
              fetchPriority="high"
            />
          </button>

          <section className="details" aria-label="Event details">
            <div className="info-card">
              <h2>ELIGIBILITY:</h2>
              <ul className="elig-list">
                {ELIGIBILITY.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="info-card">
              <h2>REGISTRATION FEES:</h2>
              <ul className="fee-list">
                {REGISTRATION_FEES.map((fee) => (
                  <li key={fee.label}>{fee.line}</li>
                ))}
              </ul>
            </div>

            <div className="actions">
              <RegisterLink className="btn btn-gold">Register</RegisterLink>
              <a className="btn btn-ghost" href={POSTER_HD} download="UTSAV-2027-Official-Poster.jpg">
                Download Poster
              </a>
            </div>
          </section>
        </div>
      </main>

      <Lightbox
        src={poster}
        alt="UTSAV 2K27 Ramp Walk Official Poster"
        downloadHref={POSTER_HD}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
