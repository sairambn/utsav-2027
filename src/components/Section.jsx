export default function Section({ id, title, intro, level = 2, className = '', children }) {
  const Heading = level === 1 ? 'h1' : 'h2'
  const topClass = level === 1 ? ' page-top' : ''
  return (
    <section id={id} className={`section${topClass}${className ? ` ${className}` : ''}`}>
      {(title || intro) && (
        <header className="section-head">
          {title && <Heading className="title">{title}</Heading>}
          {intro && <p className="intro">{intro}</p>}
        </header>
      )}
      {children}
    </section>
  )
}
