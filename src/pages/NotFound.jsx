import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'
import RegisterLink from '../components/RegisterLink.jsx'

export default function NotFound() {
  return (
    <Section level={1} title="Page not found" intro="The page you’re looking for doesn’t exist or may have moved.">
      <div className="actions">
        <Link className="btn" to="/">Back to Home</Link>
        <RegisterLink className="btn ghost">Open Google Form</RegisterLink>
      </div>
    </Section>
  )
}
