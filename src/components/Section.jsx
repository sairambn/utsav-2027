import { LotusMark } from './Ornament.jsx'
import Reveal from './Reveal.jsx'

export default function Section({ id, title, intro, level = 2, className = '', children }) {
  const Heading = `h${level}`
  return (
    <section id={id} className={`section${className ? ` ${className}` : ''}`}>
      <Reveal>
        <Heading className="title">{title}</Heading>
        <div className="divider" aria-hidden="true">
          <LotusMark size={22} />
        </div>
        {intro && <p className="intro">{intro}</p>}
      </Reveal>
      {children}
    </section>
  )
}
