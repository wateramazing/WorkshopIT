import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Lock browser zoom gestures (Ctrl/Cmd + wheel, trackpad pinch, Ctrl/Cmd + +/-/0)
const preventWheelZoom = (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
  }
}

const preventKeyZoom = (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    (e.key === '+' ||
      e.key === '-' ||
      e.key === '=' ||
      e.key === '_' ||
      e.key === '0' ||
      e.code === 'Equal' ||
      e.code === 'Minus' ||
      e.code === 'NumpadAdd' ||
      e.code === 'NumpadSubtract' ||
      e.code === 'Digit0' ||
      e.code === 'Numpad0')
  ) {
    e.preventDefault()
  }
}

const preventGesture = (e) => e.preventDefault()

window.addEventListener('wheel', preventWheelZoom, { passive: false })
window.addEventListener('keydown', preventKeyZoom)
window.addEventListener('gesturestart', preventGesture)
window.addEventListener('gesturechange', preventGesture)
window.addEventListener('gestureend', preventGesture)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
