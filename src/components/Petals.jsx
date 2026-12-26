// Decorative cinema-bokeh falling petals. Hidden for reduced-motion users (see CSS).
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 39 + 4) % 97}%`,
  animationDelay: `${-(i * 1.8)}s`,
  animationDuration: `${14 + (i % 5) * 2.8}s`,
  scale: `${0.58 + (i % 4) * 0.2}`,
  filter: i % 3 === 0 ? 'blur(1.4px)' : i % 3 === 1 ? 'blur(0.5px)' : 'none',
  opacity: i % 3 === 0 ? 0.34 : 0.42,
}))

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((style, i) => <span key={i} style={style} />)}
    </div>
  )
}
