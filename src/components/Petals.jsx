// Decorative falling petals. Hidden for users who prefer reduced motion (see CSS).
const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 5) % 98}%`,
  animationDelay: `${-(i * 1.65)}s`,
  animationDuration: `${13 + (i % 5) * 2.5}s`,
  scale: `${0.65 + (i % 4) * 0.18}`,
}))

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((style, i) => <span key={i} style={style} />)}
    </div>
  )
}
