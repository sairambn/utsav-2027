import { useCallback, useState } from 'react'
import PageBanner from '../components/PageBanner.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { useToast } from '../context/ToastContext.jsx'
import { EVENT } from '../data/event.js'
import poster from '../assets/poster.webp'
import posterTeaser from '../assets/poster-teaser.webp'
import runway from '../assets/runway.webp'
import temple from '../assets/temple.webp'
import blossom from '../assets/blossom.webp'

const OFFICIAL_POSTER_HD = '/posters/UTSAV-2027-Official-Poster-QR.jpg'
const TEASER_POSTER_HD = '/posters/UTSAV-2027-Teaser-Poster-QR.jpg'
const QR_CODE_HD = '/posters/UTSAV-2027-QR-Code.png'

const ITEMS = [
  {
    src: poster,
    title: 'Official UTSAV 2027 Poster (29 Jan 2027 · With QR)',
    alt: 'Official UTSAV 2027 Ramp Walk poster with crisp JEC, Educity, and SAC logos, date 29 January 2027, and scannable registration QR code',
    download: { href: OFFICIAL_POSTER_HD, filename: 'UTSAV-2027-Official-Poster-QR.jpg' },
  },
  {
    src: posterTeaser,
    title: 'Ramp Walk Teaser Poster (With QR)',
    alt: 'UTSAV 2027 Ramp Walk silhouette teaser poster with crisp official logos and scannable registration QR code',
    download: { href: TEASER_POSTER_HD, filename: 'UTSAV-2027-Teaser-Poster-QR.jpg' },
  },
  {
    src: QR_CODE_HD,
    title: 'Standalone Registration QR Code',
    alt: 'High-contrast royal maroon and gold QR code linking to https://utsav-2027.vercel.app',
    download: { href: QR_CODE_HD, filename: 'UTSAV-2027-QR-Code.png' },
    contain: true,
  },
  {
    src: runway,
    title: 'Pan-India Cultural Finale',
    alt: 'Widescreen photograph of a diya-lit Pan-India cultural ramp walk finale',
  },
  {
    src: temple,
    title: 'Heritage Gopuram Backdrop',
    alt: 'Temple tower artwork from the official poster',
  },
  {
    src: blossom,
    title: 'Crimson Blossom Accent',
    alt: 'Blossom branch artwork from the poster',
    pos: 'left center',
  },
]

const INVITE_TEXT = `*${EVENT.officialName} — ${EVENT.type}*\n${EVENT.tagline}\n${EVENT.dateLabel} · ${EVENT.host}, ${EVENT.college}\n${EVENT.feeLabel}\n\nRegister now: ${EVENT.siteUrl}/#/register`

const downloadForIndex = (i) => ITEMS[i]?.download || null

export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const { copy } = useClipboard()
  const { showToast } = useToast()

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(INVITE_TEXT)}`, '_blank', 'noopener,noreferrer')
  }

  const shareLink = async () => {
    const url = `${EVENT.siteUrl}/#/gallery`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${EVENT.officialName} — ${EVENT.type}`, text: EVENT.tagline, url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    const ok = await copy(url)
    showToast(ok ? 'Gallery link copied!' : 'Could not copy link automatically.')
  }

  const copyInvite = () => copy(INVITE_TEXT, 'Invite caption copied!', 'Could not copy caption automatically.')

  return (
    <>
      <PageBanner
        title="Posters and QR"
        intro="Print-ready UTSAV 2027 posters with official JEC, Educity & SAC logos and a scannable QR code."
      />
      <section className="section" aria-label="Posters and artwork">
        <div className="gallery-featured">
          <button
            type="button"
            className="poster-link"
            onClick={() => setLightboxIndex(0)}
            aria-label={`Enlarge: ${ITEMS[0].title}`}
          >
            <img src={ITEMS[0].src} alt={ITEMS[0].alt} width="960" height="1636" />
          </button>
          <div>
            <h2>Download &amp; share the posters</h2>
            <p>
              Both posters feature verified official logos and a high-contrast Level-H QR code
              pointing straight to <strong>utsav-2027.vercel.app</strong>. Ready for WhatsApp,
              Instagram and noticeboard printing.
            </p>
            <div className="actions">
              <a className="btn" href={OFFICIAL_POSTER_HD} download="UTSAV-2027-Official-Poster-QR.jpg">
                Download Official Poster
              </a>
              <a className="btn ghost" href={TEASER_POSTER_HD} download="UTSAV-2027-Teaser-Poster-QR.jpg">
                Download Teaser Poster
              </a>
              <a className="btn ghost" href={QR_CODE_HD} download="UTSAV-2027-QR-Code.png">
                Download QR Only
              </a>
            </div>
            <div className="actions" style={{ marginTop: '0.75rem' }}>
              <button type="button" className="btn ghost small" onClick={shareWhatsApp}>Share on WhatsApp</button>
              <button type="button" className="btn ghost small" onClick={copyInvite}>Copy caption</button>
              <button type="button" className="btn ghost small" onClick={shareLink}>Share link</button>
            </div>
          </div>
        </div>

        <div className="gallery">
          {ITEMS.slice(1).map((it, i) => (
            <button
              key={it.src}
              type="button"
              className={`gallery-item${it.contain ? ' is-qr' : ''}`}
              onClick={() => setLightboxIndex(i + 1)}
              aria-label={`Enlarge: ${it.title}`}
            >
              <img
                src={it.src}
                alt={it.alt}
                loading="lazy"
                decoding="async"
                style={it.pos ? { objectPosition: it.pos } : undefined}
              />
              <span>{it.title}</span>
            </button>
          ))}
        </div>

        <Lightbox
          items={ITEMS}
          index={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={closeLightbox}
          downloadForIndex={downloadForIndex}
        />
      </section>
    </>
  )
}
