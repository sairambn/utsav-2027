import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/eczar/latin-600.css'
import '@fontsource/eczar/latin-700.css'
import '@fontsource/mukta/latin-400.css'
import '@fontsource/mukta/latin-600.css'
import '@fontsource/mukta/latin-700.css'
import App from './App.jsx'
import './styles/global.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
