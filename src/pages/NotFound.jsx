import { Link } from 'react-router-dom'
import Section from '../components/Section.jsx'

export default function NotFound() {
  return (
    <Section level={1} title="Page Not Found" intro="The page you’re looking for doesn’t exist or may have moved.">
      <div className="actions">
        <Link className="btn" to="/">Back to Home</Link>
        <Link className="btn ghost" to="/register">Register for UTSAV 2027</Link>
      </div>
    </Section>
  )
}
