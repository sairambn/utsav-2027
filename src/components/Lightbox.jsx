import { useEffect, useRef, useState } from 'react'

export default function Lightbox({ src, alt, downloadHref, open, onClose }) {
  const ref = useRef(null)
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (open && !el.open) {
      setZoomed(false)
      if (typeof el.showModal === 'function') el.showModal()
      else el.setAttribute('open', '')
      document.body.style.overflow = 'hidden'
    } else if (!open && el.open) {
      if (typeof el.close === 'function') el.close()
      else el.removeAttribute('open')
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label="Official poster preview"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      {open && (
        <div className="lightbox-body">
          <div className="lightbox-top">
            <a className="btn btn-gold btn-sm" href={downloadHref} download="UTSAV-2027-Official-Poster.jpg">
              Download Poster
            </a>
            <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
          <div className={`lightbox-stage${zoomed ? ' zoomed' : ''}`}>
            <img
              className="lightbox-main"
              src={src}
              alt={alt}
              onClick={() => setZoomed((z) => !z)}
            />
          </div>
        </div>
      )}
    </dialog>
  )
}
