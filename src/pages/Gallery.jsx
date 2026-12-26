import { useEffect, useRef, useState } from 'react'
import Section from '../components/Section.jsx'
import Reveal from '../components/Reveal.jsx'
import PosterTilt from '../components/PosterTilt.jsx'
import Toast from '../components/Toast.jsx'
import { CornerFiligree } from '../components/Ornament.jsx'
import { EVENT } from '../data/event.js'
import poster from '../assets/poster.jpg'
import posterHD from '../assets/poster-optimized.jpg'
import runway from '../assets/runway.jpg'
import temple from '../assets/temple.webp'
import blossom from '../assets/blossom.webp'

const ITEMS = [
  { src: poster, title: 'Official UTSAV 2027 Poster (Photorealistic)', alt: 'Ultra-realistic official UTSAV 2027 ramp walk poster dated 29 January 2027 with crisp official logos' },
  { src: runway, title: 'Grand Runway Photograph', alt: 'Ultra-realistic golden-hour fashion runway photograph beside a Thanjavur Dravidian temple gopuram' },
  { src: temple, title: 'Heritage Gopuram Backdrop', alt: 'Temple tower artwork from the official poster' },
  { src: blossom, title: 'Crimson Blossom Accent', alt: 'Blossom branch and falling petals artwork from the poster', pos: 'left center' },
]

const INVITE_TEXT = `✨ ${EVENT.officialName} — ${EVENT.type} ✨\n${EVENT.tagline}\n📅 ${EVENT.dateLabel}\n🏛 ${EVENT.host}, ${EVENT.college}\n\nRegister now: ${typeof window !== 'undefined' ? window.location.origin : 'https://utsav-2027.vercel.app'}/#/register`

export default function Gallery() {
  const dialog = useRef(null)
  const touchStartX = useRef(null)
  const [index, setIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [toast, setToast] = useState('')

  const openAt = (i) => {
    setIndex(i)
    setZoomed(false)
    dialog.current?.showModal()
  }

  const close = () => {
    setZoomed(false)
    dialog.current?.close()
  }

  const prev = () => {
    setZoomed(false)
    setIndex((i) => (i - 1 + ITEMS.length) % ITEMS.length)
  }

  const next = () => {
    setZoomed(false)
    setIndex((i) => (i + 1) % ITEMS.length)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (!dialog.current?.open) return
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'z' || e.key === 'Z') setZoomed((z) => !z)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current === null || zoomed) return
    const delta = (e.changedTouches?.[0]?.clientX ?? 0) - touchStartX.current
    touchStartX.current = null
    if (delta > 50) prev()
    else if (delta < -50) next()
  }

  const sharePoster = async () => {
    const url = `${window.location.origin}/#/gallery`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${EVENT.officialName} — ${EVENT.type}`, text: EVENT.tagline, url })
        return
      } catch {
        // user canceled share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setToast('Gallery link copied to clipboard!')
    } catch {
      setToast('Could not copy link automatically.')
    }
  }

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(INVITE_TEXT)
      setToast('Event invite caption copied!')
    } catch {
      setToast('Could not copy caption automatically.')
    }
  }

  const current = ITEMS[index]

  return (
    <Section
      level={1}
      title="Gallery"
      intro="Official photorealistic campaign poster and heritage runway photography for UTSAV 2027. Stage highlights will be added after the celebration."
    >
      <Reveal>
        <div className="gallery-featured card">
          <CornerFiligree />
          <div className="poster-stage">
            <PosterTilt onClick={() => openAt(0)} ariaLabel={`Enlarge: ${ITEMS[0].title}`}>
              <img src={ITEMS[0].src} alt={ITEMS[0].alt} />
            </PosterTilt>
          </div>
          <div className="gallery-featured-copy">
            <span className="badge status-main" style={{ marginBottom: '0.9rem' }}>Official Poster · {EVENT.dateLabel}</span>
            <h2>{EVENT.officialName} — {EVENT.type}</h2>
            <p className="tagline" style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>{EVENT.tagline}</p>
            <p className="meta">
              Crafted in photorealistic fashion-week quality with your high-resolution official Jeppiaar Engineering College, Jeppiaar Educity, and SAC crests, sunlit Dravidian temple backdrop, and the confirmed event date (<strong>{EVENT.dateLabel}</strong>).
            </p>

            <dl className="poster-specs">
              <div><dt>Resolution</dt><dd>1664 × 2496 px</dd></div>
              <div><dt>Aspect Ratio</dt><dd>2 : 3 Vertical</dd></div>
              <div><dt>Edition</dt><dd>Print &amp; Social HD</dd></div>
            </dl>

            <div className="actions poster-actions">
              <button type="button" className="btn small" onClick={() => openAt(0)}>Open Cinema View</button>
              <a className="btn small ghost" href={posterHD} download="UTSAV-2027-Official-Poster.jpg">
                Download HD Poster
              </a>
              <button type="button" className="btn small ghost" onClick={sharePoster}>Share Link</button>
              <button type="button" className="btn small ghost" onClick={copyInvite}>Copy Invite Text</button>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="gallery">
        {ITEMS.slice(1).map((it, i) => (
          <Reveal key={it.src} delay={i * 80}>
            <button
              type="button"
              className="gallery-item"
              onClick={() => openAt(i + 1)}
              aria-label={`Enlarge: ${it.title}`}
              style={{ width: '100%' }}
            >
              <img src={it.src} alt={it.alt} loading="lazy" style={it.pos ? { objectPosition: it.pos } : undefined} />
              <div className="gallery-caption">
                <span>{it.title}</span>
                <span className="gallery-open-hint">View →</span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={current.title}
        onClick={(e) => { if (e.target === dialog.current) close() }}
      >
        <div
          className="lightbox-body"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="lightbox-top">
            <span className="lightbox-hint">← / → browse · Z zoom · Esc close</span>
            <button type="button" className="lightbox-close" aria-label="Close gallery" onClick={close}>✕</button>
          </div>

          <div className={`lightbox-stage${zoomed ? ' zoomed' : ''}`}>
            <img
              key={current.src}
              className="lightbox-main"
              src={index === 0 ? posterHD : current.src}
              alt={current.alt}
              onClick={() => setZoomed((z) => !z)}
            />
          </div>

          <div className="lightbox-controls">
            <button type="button" className="btn small ghost" onClick={prev}>← Previous</button>
            <span className="lightbox-meta" aria-live="polite">
              {current.title} ({index + 1} / {ITEMS.length})
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="btn small ghost" onClick={() => setZoomed((z) => !z)}>
                {zoomed ? 'Fit (1×)' : 'Zoom (2×)'}
              </button>
              <button type="button" className="btn small ghost" onClick={next}>Next →</button>
            </div>
          </div>

          <div className="lightbox-thumbs" aria-label="Choose artwork">
            {ITEMS.map((it, i) => (
              <button
                key={it.src}
                type="button"
                className={`lightbox-thumb${i === index ? ' active' : ''}`}
                aria-label={`Show ${it.title}`}
                onClick={() => { setZoomed(false); setIndex(i) }}
              >
                <img src={it.src} alt="" style={it.pos ? { objectPosition: it.pos } : undefined} />
              </button>
            ))}
          </div>
        </div>
      </dialog>

      <Toast message={toast} onDone={() => setToast('')} />
    </Section>
  )
}
