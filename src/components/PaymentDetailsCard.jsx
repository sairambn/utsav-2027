import { CornerFiligree } from './Ornament.jsx'
import { useClipboard } from '../hooks/useClipboard.js'
import { PAYMENT } from '../data/event.js'

const ROWS = [
  { key: 'accountName', label: 'Account Name', value: PAYMENT.accountName, toast: 'Account name copied!' },
  { key: 'accountNumber', label: 'Account Number', value: PAYMENT.accountNumber, toast: 'Account number copied!', mono: true },
  { key: 'ifsc', label: 'IFSC Code', value: PAYMENT.ifsc, toast: 'IFSC code copied!', mono: true },
]

/** Official UTSAV 2027 bank account details card with one-click copy buttons. */
export default function PaymentDetailsCard() {
  const { copy } = useClipboard(2000)

  return (
    <div className="payment-card">
      <CornerFiligree />
      <div className="payment-warning" role="note">
        <span className="payment-warn-icon" aria-hidden="true">⚠</span>
        <span>{PAYMENT.warning}</span>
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
              className="btn small ghost payment-copy-btn"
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
