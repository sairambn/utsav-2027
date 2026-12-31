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
          <span className="eyebrow-pill">{EVENT.dateLabel} · {EVENT.timeLabel} · {EVENT.host}</span>
          <h2>Complete registration &amp; payment on Google Form</h2>
          <p>
            Only currently degree-pursuing students are eligible. Indian traditional
            attire is mandatory. Payment is accepted only via bank transfer inside the official form.
          </p>
          <div className="fee-tiers">
            <div><span>Solo · 5 mins</span><strong>₹{FEES.solo}</strong></div>
            <div><span>Couple (2) · 7 mins</span><strong>₹{FEES.couple}</strong></div>
            <div><span>Group ({FEES.groupMin}–{FEES.groupMax}) · 9 mins</span><strong>₹{FEES.groupPerHead}/head</strong></div>
          </div>
          <ul className="checklist">
            <li>Sign in with a Google account (required for file uploads).</li>
            <li>Keep College ID card(s) ready — combined file for Couple / Group entries.</li>
            <li>Have your bank transfer screenshot, transfer date, UTR reference &amp; account holder name ready.</li>
            <li>Pre-submit your music track (optional) inside the form.</li>
          </ul>
          <div className="actions center">
            <RegisterLink className="btn">Open Official Google Form</RegisterLink>
            <Link className="btn ghost" to="/categories">View Rules &amp; Categories</Link>
          </div>
        </div>
      </section>
    </>
  )
}
