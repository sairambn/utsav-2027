import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import QuickActions from '../components/QuickActions.jsx'
import Section from '../components/Section.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import { useScrollLink } from '../hooks/useScrollLink.js'
import { EVENT, CATEGORIES, SCHEDULE, WHY_PARTICIPATE } from '../data/event.js'
import poster from '../assets/poster.webp'

export default function Home() {
  const journeyRef = useRef(null)
  useScrollLink(journeyRef)

  return (
    <>
      <Hero />
      <QuickActions />

      <Section
        id="categories"
        title="Choose your category"
        intro={`Six competitions, one grand stage. ${EVENT.feeLabel}.`}
      >
        <div className="cat-grid">
          {CATEGORIES.map((c) => <CategoryCard key={c.id} category={c} />)}
        </div>
      </Section>

      <div className="band">
        <Section title="From registration to the ramp">
          <ol className="journey" ref={journeyRef}>
            {SCHEDULE.map((s) => (
              <li key={s.step}>
                <span className="journey-date">{s.date}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <Section title={EVENT.ctaHeadline} className="closing">
        <div className="closing-grid">
          <Link to="/gallery" className="poster-link" aria-label="View and download official posters with QR code">
            <img src={poster} alt="Official UTSAV 2027 Ramp Walk poster with logos and QR code" width="960" height="1636" loading="lazy" decoding="async" />
          </Link>
          <div>
            <ul className="why">
              {WHY_PARTICIPATE.map((w) => (
                <li key={w.title}>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </li>
              ))}
            </ul>
            <div className="actions no-print">
              <Link className="btn" to="/register">Register your entry</Link>
              <Link className="btn ghost" to="/gallery">Get posters &amp; QR</Link>
              <Link className="btn ghost" to="/contact">Ask a coordinator</Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
