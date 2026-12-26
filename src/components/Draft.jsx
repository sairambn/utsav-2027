import { IS_PROPOSED } from '../data/event.js'

export default function Draft() {
  return IS_PROPOSED
    ? <p className="note">Proposed details. The Student Affairs Council will confirm the final version.</p>
    : null
}
