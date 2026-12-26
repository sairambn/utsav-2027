import RegisterLink from './RegisterLink.jsx'
import college from '../assets/logo-college.webp'
import educity from '../assets/logo-educity.webp'
import sac from '../assets/logo-sac.webp'

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="logos">
          <img src={college} alt="Jeppiaar Engineering College" width="150" height="44" />
          <span className="logo-sep" aria-hidden="true" />
          <img src={educity} alt="Jeppiaar Educity" width="35" height="44" />
          <span className="logo-sep" aria-hidden="true" />
          <img src={sac} alt="Student Affairs Council" width="39" height="44" />
        </div>
        <RegisterLink className="btn btn-gold">Register</RegisterLink>
      </div>
    </header>
  )
}
