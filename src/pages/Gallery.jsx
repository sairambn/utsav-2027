import { useCallback, useState } from 'react'
import Section from '../components/Section.jsx'
import Reveal from '../components/Reveal.jsx'
import PosterTilt from '../components/PosterTilt.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { CornerFiligree } from '../components/Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { useToast } from '../context/ToastContext.jsx'
import { EVENT } from '../data/event.js'
import poster from '../assets/poster.jpg'
import posterHD from '../assets/poster-optimized.jpg'
import runway from '../assets/runway.jpg'
import temple from '../assets/temple.webp'
import blossom from '../assets/blossom.webp'

const ITEMS = [
  { src: poster, title: 'Official UTSAV 2027 Pan-India Poster', alt: 'Cinematic 70mm UTSAV 2027 Ramp Walk poster depicting cultures across India with crisp official logos and date 29 January 2027' },
  { src: runway, title: 'Pan-India Cultural Finale', alt: 'Widescreen 70mm cinematic photograph of a diya- and lamp-lit Pan-India cultural ramp walk finale' },
  { src: temple, title: 'Heritage Gopuram Backdrop', alt: 'Temple tower artwork from the official poster' },
  { src: blossom, title: 'Crimson Blossom Accent', alt: 'Blossom branch and falling petals artwork from the poster', pos: 'left center' },
]

const INVITE_TEXT = `✨ ${EVENT.officialName} — ${EVENT.type} ✨\n${EVENT.tagline}\n📅 ${EVENT.dateLabel}\n🏛 ${EVENT.host}, ${EVENT.college}\n\nRegister now: ${typeof window !== 'undefined' ? window.location.origin : 'https://utsav-2027.vercel.app'}/#/register`

const hdSrcForIndex = (i) => (i === 0 ? posterHD : null)

export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const { copy } = useClipboard()
  const { showToast } = useToast()

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  const sharePoster = async () => {
    const url = `${window.location.origin}/#/gallery`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${EVENT.officialName} — ${EVENT.type}`, text: EVENT.tagline, url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    const ok = await copy(url)
    showToast(ok ? 'Gallery link copied to clipboard!' : 'Could not copy link automatically.')
  }

  const copyInvite = () => copy(INVITE_TEXT, 'Event invite caption copied!')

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
            <PosterTilt onClick={() => setLightboxIndex(0)} ariaLabel={`Enlarge: ${ITEMS[0].title}`}>
              <img src={ITEMS[0].src} alt={ITEMS[0].alt} />
            </PosterTilt>
          </div>
          <div className="gallery-featured-copy">
            <span className="badge status-main" style={{ marginBottom: '0.9rem' }}>Official Poster · {EVENT.dateLabel}</span>
            <h2>{EVENT.officialName} — {EVENT.type}</h2>
            <p className="tagline" style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>{EVENT.tagline}</p>
            <p className="meta">
              Crafted in 70mm theatrical cinema style uniting cultures across India — Tamil Nadu Kanchipuram, Kerala Kasavu, Rajasthani Bandhani, Bengali red-white handloom, Northeast Muga silk, Maharashtrian Nauvari, and North Indian sherwani — with your crisp official JEC, Educity, and SAC crests and confirmed date (<strong>{EVENT.dateLabel}</strong>).
            </p>

            <dl className="poster-specs">
              <div><dt>Resolution</dt><dd>1664 × 2496 px</dd></div>
              <div><dt>Aspect Ratio</dt><dd>2 : 3 Vertical</dd></div>
              <div><dt>Edition</dt><dd>Print &amp; Social HD</dd></div>
            </dl>

            <div className="actions poster-actions">
              <button type="button" className="btn small" onClick={() => setLightboxIndex(0)}>Open Cinema View</button>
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
              onClick={() => setLightboxIndex(i + 1)}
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

      <Lightbox
        items={ITEMS}
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={closeLightbox}
        hdSrcForIndex={hdSrcForIndex}
      />
    </Section>
  )
}
