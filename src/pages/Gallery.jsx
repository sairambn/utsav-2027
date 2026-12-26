import { useCallback, useState } from 'react'
import PageBanner from '../components/PageBanner.jsx'
import Lightbox from '../components/Lightbox.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { useToast } from '../context/ToastContext.jsx'
import { EVENT } from '../data/event.js'
import poster from '../assets/poster.webp'

const OFFICIAL_POSTER_HD = '/posters/UTSAV-2027-Official-Poster.jpg'

const ITEMS = [
  {
    src: poster,
    title: 'Official UTSAV 2027 Ramp Walk Poster',
    alt: 'Official UTSAV 2027 Ramp Walk poster with crisp JEC, Educity, and SAC logos and scannable registration QR code',
    download: { href: OFFICIAL_POSTER_HD, filename: 'UTSAV-2027-Official-Poster.jpg' },
  },
]

const INVITE_TEXT = `*${EVENT.officialName} — ${EVENT.type}*\n${EVENT.tagline}\n${EVENT.dateLabel} · ${EVENT.host}, ${EVENT.college}\n${EVENT.feeLabel}\n\nView details & register via official Google Form:\n${EVENT.siteUrl}`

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
    const url = `${EVENT.siteUrl}/#/poster`
    if (navigator.share) {
      try {
        await navigator.share({ title: `${EVENT.officialName} — ${EVENT.type}`, text: EVENT.tagline, url })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    const ok = await copy(url)
    showToast(ok ? 'Poster link copied!' : 'Could not copy link automatically.')
  }

  const copyInvite = () => copy(INVITE_TEXT, 'Invite caption copied!', 'Could not copy caption automatically.')

  return (
    <>
      <PageBanner
        title="Official Poster"
        intro="The official UTSAV 2027 Ramp Walk poster with verified JEC, Educity & SAC logos and scannable QR code."
      />
      <section className="section poster-stage" aria-label="Official poster">
        <div className="gallery-featured poster-showcase">
          <button
            type="button"
            className="poster-frame poster-link"
            onClick={() => setLightboxIndex(0)}
            aria-label="Enlarge official UTSAV 2027 poster"
          >
            <img src={ITEMS[0].src} alt={ITEMS[0].alt} width="960" height="1723" />
          </button>
          <div className="poster-copy">
            <span className="eyebrow-pill">Official Event Poster · {EVENT.dateLabel}</span>
            <h2>Share &amp; scan to register</h2>
            <p>
              Print it for noticeboards or share it in your class WhatsApp group. The QR code opens{' '}
              <strong>utsav-2027.vercel.app</strong> with all event details and the link to register.
            </p>
            <p className="form-only-note">
              Registration and payment details are submitted <strong>only through the official Google Form</strong>.
            </p>
            <div className="actions">
              <RegisterLink className="btn">Register on Google Form</RegisterLink>
              <a className="btn ghost" href={OFFICIAL_POSTER_HD} download="UTSAV-2027-Official-Poster.jpg">
                Download HD Poster
              </a>
            </div>
            <div className="actions" style={{ marginTop: '0.75rem' }}>
              <button type="button" className="btn ghost small" onClick={shareWhatsApp}>Share on WhatsApp</button>
              <button type="button" className="btn ghost small" onClick={copyInvite}>Copy caption</button>
              <button type="button" className="btn ghost small" onClick={shareLink}>Share link</button>
            </div>
          </div>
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
