import { CornerFiligree } from './Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { FEES, PAYMENT } from '../data/event.js'
import { formatINR } from '../lib/validation.js'

const ROWS = [
  { key: 'accountName', label: 'Account Name', value: PAYMENT.accountName, toast: 'Account name copied!' },
  { key: 'accountNumber', label: 'Account Number', value: PAYMENT.accountNumber, toast: 'Account number copied!', mono: true },
  { key: 'ifsc', label: 'IFSC Code', value: PAYMENT.ifsc, toast: 'IFSC code copied!', mono: true },
]

const ALL_DETAILS = `Account Name: ${PAYMENT.accountName}\nAccount Number: ${PAYMENT.accountNumber}\nIFSC Code: ${PAYMENT.ifsc}`

/** Official UTSAV 2027 bank account details card with live calculated fee + copy pills. */
export default function PaymentDetailsCard({ fee = null }) {
  const { copy } = useClipboard(2000)

  return (
    <div className="payment-card">
      <CornerFiligree />

      {fee ? (
        <div className="fee-summary-bar" aria-live="polite">
          <div>
            <span className="fee-summary-label">Amount Payable · {fee.label}</span>
            <span className="fee-summary-formula">{fee.formula}</span>
          </div>
          <strong className="fee-summary-amount">{formatINR(fee.amount)}</strong>
        </div>
      ) : (
        <div className="fee-tiers">
          <div><span>Solo</span><strong>₹{FEES.solo}</strong></div>
          <div><span>Couple (2)</span><strong>₹{FEES.couple}</strong></div>
          <div><span>Group ({FEES.groupMin}–{FEES.groupMax})</span><strong>₹{FEES.groupPerHead}/head</strong></div>
        </div>
      )}

      <div className="payment-head">
        <div className="payment-warning" role="note">
          <span className="payment-warn-icon" aria-hidden="true">⚠</span>
          <span>{PAYMENT.warning}</span>
        </div>
        <button
          type="button"
          className="payment-copy-all"
          onClick={() => copy(ALL_DETAILS, 'All bank details copied!', 'Could not copy automatically.')}
        >
          ⧉ Copy all
        </button>
      </div>

      <div className="payment-rows">
        {ROWS.map((row) => (
          <div className="payment-row" key={row.key}>
            <div className="payment-row-info">
              <span className="payment-label">{row.label}</span>
              <span className={`payment-value${row.mono ? ' mono' : ''}`}>{row.value}</span>
            </div>
            <button
              type="button"
              className="payment-copy-btn"
              onClick={() => copy(row.value, row.toast, 'Could not copy automatically.')}
              aria-label={`Copy ${row.label}`}
            >
              ⧉ Copy
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
