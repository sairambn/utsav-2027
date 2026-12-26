import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import QuickActions from '../components/QuickActions.jsx'
import Section from '../components/Section.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import { useScrollLink } from '../hooks/useScrollLink.js'
import { EVENT, CATEGORIES, SCHEDULE, WHY_PARTICIPATE } from '../data/event.js'
import poster from '../assets/poster.webp'

const OFFICIAL_POSTER_HD = '/posters/UTSAV-2027-Official-Poster.jpg'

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
        <p className="form-only-note">
          Registration and payment details are submitted <strong>only through the official Google Form</strong>.
        </p>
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
          <Link to="/poster" className="poster-frame poster-link" aria-label="View and download the official UTSAV 2027 poster">
            <img
              src={poster}
              alt="Official UTSAV 2027 Ramp Walk poster with crisp JEC, Educity, and SAC logos and registration QR code"
              width="960"
              height="1723"
              loading="lazy"
              decoding="async"
            />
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
            <p className="form-only-note" style={{ marginTop: '1.5rem' }}>
              All entries and payment details are accepted exclusively through the official Google Form.
            </p>
            <div className="actions no-print">
              <RegisterLink className="btn">Register on Google Form</RegisterLink>
              <a className="btn ghost" href={OFFICIAL_POSTER_HD} download="UTSAV-2027-Official-Poster.jpg">
                Download Poster
              </a>
              <Link className="btn ghost" to="/contact">Ask a coordinator</Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
