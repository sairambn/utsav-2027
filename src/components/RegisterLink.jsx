import { REGISTER_URL } from '../data/event.js'

export default function RegisterLink({ children, ...props }) {
  return (
    <a {...props} href={REGISTER_URL} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
