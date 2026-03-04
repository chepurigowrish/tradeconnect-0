import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Background elements to render outside React roots to avoid re-rendering
const Background = () => (
  <div className="ocean-bg">
    <div className="stars"></div>
    <div className="grid-lines"></div>
    <div className="ship-silhouette">🚢</div>
    <div className="wave-container">
      <div className="wave"></div>
      <div className="wave wave2"></div>
    </div>
  </div>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Background />
    <App />
  </StrictMode>,
)
