import { useRef } from 'react'
import { useScrollLink } from '../hooks/useScrollLink.js'
import wall from '../assets/scene/wall.webp'
import garland from '../assets/scene/garland.webp'

/** Parallax Kanchipuram-maroon inner page header. */
export default function PageBanner({ title, intro }) {
  const ref = useRef(null)
  useScrollLink(ref)
  return (
    <header className="banner" ref={ref}>
      <img className="banner-wall" src={wall} alt="" aria-hidden="true" decoding="async" />
      <img className="banner-toran left" src={garland} alt="" aria-hidden="true" decoding="async" />
      <img className="banner-toran right" src={garland} alt="" aria-hidden="true" decoding="async" />
      <div className="banner-copy">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </header>
  )
}
