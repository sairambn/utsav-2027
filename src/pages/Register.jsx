import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner.jsx'
import RegisterLink from '../components/RegisterLink.jsx'
import { EVENT, FEES } from '../data/event.js'

export default function Register() {
  return (
    <>
      <PageBanner
        title="Register"
        intro="All UTSAV 2027 registrations and payment details are submitted exclusively through the official Google Form."
      />
      <section className="section narrow" aria-label="Official registration">
        <div className="handoff-card">
          <span className="eyebrow-pill">{EVENT.dateLabel} · {EVENT.host}</span>
          <h2>Complete registration &amp; payment on Google Form</h2>
          <p>
            To keep every entry and payment verified in one place, please submit your details and
            payment information only through the official Google Form below.
          </p>
          <div className="fee-tiers">
            <div><span>Solo</span><strong>₹{FEES.solo}</strong></div>
            <div><span>Couple (2)</span><strong>₹{FEES.couple}</strong></div>
            <div><span>Group ({FEES.groupMin}–{FEES.groupMax})</span><strong>₹{FEES.groupPerHead}/head</strong></div>
          </div>
          <div className="actions center">
            <RegisterLink className="btn">Open Official Google Form</RegisterLink>
            <Link className="btn ghost" to="/categories">View Rules &amp; Categories</Link>
          </div>
        </div>
      </section>
    </>
  )
}
