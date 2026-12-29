import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './assets/styles/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  
    <BrowserRouter>
      <App />
    </BrowserRouter>
  
)
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href*="wa.me"], a[href*="whatsapp.com"]');
  if (!link) return;
  window.gtag?.('event', 'klik_wa', {
    tombol: link.textContent.trim().slice(0, 50) || 'ikon',
    halaman: location.pathname + location.hash,
  });
}, true);