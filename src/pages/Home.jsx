import { useState } from 'react'
import { Link } from 'react-router-dom'
import Countdown from '../components/Countdown.jsx'
import Section from '../components/Section.jsx'
import Draft from '../components/Draft.jsx'
import Reveal from '../components/Reveal.jsx'
import SpotlightCard from '../components/SpotlightCard.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import {
  CornerFiligree,
  LotusMark,
  MarqueeTicker,
  ShimmerEmbers,
} from '../components/Ornament.jsx'
import { EVENT, CATEGORIES, FEES, WHY_PARTICIPATE } from '../data/event.js'
import title from '../assets/title.webp'
import runway from '../assets/runway.jpg'
import temple from '../assets/temple.webp'
import blossom from '../assets/blossom.webp'
import poster from '../assets/poster.jpg'

const MARQUEE_ITEMS = [
  'UTSAV 2027',
  '29 January 2027',
  'Solo ₹350 · Couple ₹700 · Group (7–9) ₹200/head',
  'Grace in Every Stride',
  'Six Flagship Competitions',
  'Tradition, Talent & Togetherness',
  'Student Affairs Council',
  'Jeppiaar Engineering College',
]

const QUICK_MODES = [
  ['all', 'All (6)'],
  ['individual', 'Solo · ₹350'],
  ['pair', 'Couple · ₹700'],
  ['both', 'Group (7–9) · ₹200/head'],
]

export default function Home() {
  const [quickMode, setQuickMode] = useState('all')
  const visibleCategories = quickMode === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.mode === quickMode)

  return (
    <>
      <div className="hero">
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-aura" />
          <div className="stage-beam beam-left" />
          <div className="stage-beam beam-right" />
          <ShimmerEmbers />
        </div>
        <div className="hero-content">
          <p className="eyebrow">
            <span className="eyebrow-badge">
              <LotusMark size={14} />
              {EVENT.host}
            </span>
            <br />
            {EVENT.college} · proudly presents
          </p>
          <h1><img src={title} alt={EVENT.officialName} /></h1>
          <p className="tagline">{EVENT.tagline}</p>
          <p className="kind">{EVENT.type}</p>

          <div className="date-ribbon">
            <LotusMark size={15} className="ribbon-lotus" />
            <strong>{EVENT.dateLabel}</strong>
            <LotusMark size={15} className="ribbon-lotus" />
            <span>{EVENT.subtitle}</span>
          </div>

          <div className="actions">
            <Link className="btn" to="/register">Register Now</Link>
            <Link className="btn ghost" to="/categories">Explore Categories</Link>
          </div>

          <div className="runway-frame">
            <div className="runway-inner">
              <img
                className="runway"
                src={runway}
                alt="Pan-India cultural ramp walk finale featuring models in Tamil Nadu Kanchipuram, Kerala Kasavu, Rajasthani Bandhani, Bengali handloom, Northeast Muga silk, and emerald sherwani on a diya-lit heritage courtyard runway"
              />
            </div>
          </div>

          <Countdown date={EVENT.date} label={`Countdown to ${EVENT.dateLabel}`} />
        </div>
      </div>

      <MarqueeTicker items={MARQUEE_ITEMS} />

      <Section title="About UTSAV 2027">
        <div className="heritage-split">
          <Reveal>
            <div className="heritage-photo">
              <img src={temple} alt="Golden temple tower heritage artwork" loading="lazy" />
              <div className="heritage-caption">{EVENT.motto}</div>
            </div>
          </Reveal>
          <Reveal delay={120} className="heritage-copy">
            <p className="heritage-lead">“{EVENT.subtitle}”</p>
            <p className="meta" style={{ fontSize: '1rem' }}>
              The Student Affairs Council (SAC), Jeppiaar Engineering College, invites enthusiastic students from all departments to step onto the runway for <strong style={{ color: 'var(--gold-bright)' }}>{EVENT.officialName}</strong> — a grand celebration of India’s heritage, traditional attire, creative ethnic fashion, regional artistry, and stage confidence.
            </p>
            <dl className="facts">
              <div><dt>Event Date</dt><dd>{EVENT.dateLabel}</dd></div>
              <div><dt>Categories</dt><dd>{CATEGORIES.length} Competitions</dd></div>
              <div><dt>Venue &amp; Time</dt><dd>{EVENT.venue || 'TBA by SAC'}</dd></div>
              <div><dt>Organised By</dt><dd>SAC · JEC</dd></div>
            </dl>
          </Reveal>
        </div>
      </Section>

      <Section
        title="Competition Categories"
        intro="Six official categories celebrating traditional attire, creative ethnic fashion, pair coordination, and regional culture."
      >
        <Draft />
        <div className="fee-banner-grid">
          <div className="fee-pill-card">
            <span className="fee-pill-label">Solo Ramp Walk</span>
            <strong>₹{FEES.solo}</strong>
            <span className="meta">1 participant</span>
          </div>
          <div className="fee-pill-card featured">
            <span className="fee-pill-label">Couple Ramp Walk</span>
            <strong>₹{FEES.couple}</strong>
            <span className="meta">One pair (2 participants)</span>
          </div>
          <div className="fee-pill-card">
            <span className="fee-pill-label">Group Ramp Walk</span>
            <strong>₹{FEES.groupPerHead}<span>/head</span></strong>
            <span className="meta">{FEES.groupMin}–{FEES.groupMax} participants (₹1,400–₹1,800)</span>
          </div>
        </div>
        <div className="filter-bar no-print" role="group" aria-label="Find your category">
          {QUICK_MODES.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={quickMode === key}
              className={`pill-btn${quickMode === key ? ' active' : ''}`}
              onClick={() => setQuickMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={`grid${visibleCategories.length === 1 ? ' single-result' : ''}`}>
          {visibleCategories.map((c, idx) => (
            <Reveal key={c.id} delay={(idx % 3) * 80}>
              <CategoryCard category={c} headingLevel={3} ctaLabel="Enter now →" />
            </Reveal>
          ))}
        </div>
        <div className="center" style={{ marginTop: '2.2rem' }}>
          <Link className="btn ghost" to="/categories">View Full Rules &amp; Guidelines</Link>
        </div>
      </Section>

      <Section title="Why Participate?">
        <div className="grid four">
          {WHY_PARTICIPATE.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 70}>
              <SpotlightCard className="card interactive pillar-card" style={{ height: '100%' }}>
                <span className="pillar-num">0{idx + 1} · PILLAR</span>
                <h3>{item.title}</h3>
                <p className="meta">{item.text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Visual Showcase" intro="Explore the official UTSAV 2027 campaign poster and heritage runway artwork.">
        <Reveal>
          <div className="editorial-strip">
            <Link to="/gallery" className="editorial-tile">
              <img src={poster} alt="Official UTSAV 2027 Poster" loading="lazy" style={{ objectPosition: 'center 16%' }} />
              <div className="editorial-overlay">
                <span className="badge">Official Campaign</span>
                <h3>UTSAV 2027 Poster</h3>
                <p>Tap to inspect the complete artwork collection in cinema lightbox view →</p>
              </div>
            </Link>
            <Link to="/schedule" className="editorial-tile">
              <img src={blossom} alt="Crimson blossom runway artwork" loading="lazy" style={{ objectPosition: 'left center' }} />
              <div className="editorial-overlay">
                <span className="badge status-open">Road to {EVENT.dateLabel}</span>
                <h3>Event Journey &amp; Briefings</h3>
                <p>Check milestones, rehearsal expectations, and coordinator guidance →</p>
              </div>
            </Link>
          </div>
        </Reveal>
      </Section>

      <Section className="compact" title={EVENT.officialName}>
        <Reveal>
          <div className="spotlight-banner">
            <CornerFiligree />
            <LotusMark size={30} className="ribbon-lotus" />
            <h2>{EVENT.ctaHeadline}</h2>
            <p className="motto">{EVENT.officialName} – {EVENT.motto}</p>
            <div className="actions">
              <Link className="btn" to="/register">Register Your Entry</Link>
              <Link className="btn ghost" to="/contact">Contact &amp; FAQ</Link>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  )
}
