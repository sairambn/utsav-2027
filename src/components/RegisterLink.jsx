import { REGISTER_URL } from '../data/event.js'

/** Opens the official UTSAV 2027 Google Form (registration & payment details). */
export default function RegisterLink({ children, ...props }) {
  return (
    <a {...props} href={REGISTER_URL} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
