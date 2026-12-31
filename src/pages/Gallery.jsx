import { useCallback, useState } from 'react'
import PageBanner from '../components/PageBanner.jsx'
import Lightbox from '../components/Lightbox.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import { EVENT } from '../data/event.js'
import poster from '../assets/poster.webp'

const OFFICIAL_POSTER_HD = '/posters/UTSAV-2027-Official-Poster.jpg'

const ITEMS = [
  {
    src: poster,
    title: 'Official UTSAV 2027 Ramp Walk Poster',
    alt: 'Official UTSAV 2027 Ramp Walk poster',
    download: { href: OFFICIAL_POSTER_HD, filename: 'UTSAV-2027-Official-Poster.jpg' },
  },
]

const downloadForIndex = (i) => ITEMS[i]?.download || null

export default function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  return (
    <>
      <PageBanner
        title="Official Poster"
        intro={`${EVENT.dateLabel} · ${EVENT.timeLabel} · ${EVENT.college}`}
      />
      <section className="section poster-stage" aria-label="Official poster">
        <div className="gallery-featured poster-showcase">
          <button
            type="button"
            className="poster-frame poster-link"
            onClick={() => setLightboxIndex(0)}
            aria-label="Enlarge official UTSAV 2027 poster"
          >
            <img src={ITEMS[0].src} alt={ITEMS[0].alt} width="960" height="1732" />
          </button>
          <div className="poster-copy">
            <span className="eyebrow-pill">{EVENT.officialName} · {EVENT.dateLabel} · {EVENT.timeLabel}</span>
            <h2>{EVENT.officialName} {EVENT.type}</h2>
            <p>
              {EVENT.feeLabel}. Duration: Solo – 5 mins · Couple – 7 mins · Group – 9 mins.
              Only currently degree-pursuing students are eligible. Indian traditional attire is mandatory.
            </p>
            <p className="form-only-note">
              Registration and payment details are submitted <strong>only through the official Google Form</strong>.
            </p>
            <div className="actions">
              <RegisterLink className="btn">Register on Google Form</RegisterLink>
              <a className="btn ghost" href={OFFICIAL_POSTER_HD} download="UTSAV-2027-Official-Poster.jpg">
                Download Poster
              </a>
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
