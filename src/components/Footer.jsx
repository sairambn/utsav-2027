import { Link } from 'react-router-dom'
import RegisterLink from './RegisterLink.jsx'
import { EVENT } from '../data/event.js'
import { LotusMark } from './Ornament.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-head">
            <LotusMark size={22} />
            <p className="display">{EVENT.officialName}</p>
          </div>
          <p className="footer-motto">{EVENT.motto}</p>
          <p className="meta">
            {EVENT.host}<br />
            {EVENT.college}
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/categories">Categories &amp; Rules</Link></li>
            <li><Link to="/schedule">Schedule</Link></li>
            <li><Link to="/poster">Official Poster</Link></li>
          </ul>
        </div>
        <div>
          <h3>Participate</h3>
          <ul>
            <li><RegisterLink>Google Form Registration</RegisterLink></li>
            <li><Link to="/contact">FAQ &amp; Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>{EVENT.officialName} · {EVENT.dateLabel}</span>
        <span>Under the guidance of Dr. A. Vidhya, M.E., Ph.D. · Head of the Department, AI &amp; ML</span>
        <span>Registration &amp; payment via official Google Form only</span>
      </div>
    </footer>
  )
}
