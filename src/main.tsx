import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Service Worker Management (Disabled on localhost for clean hot-reload development)
if ('serviceWorker' in navigator) {
  if (window.location.hostname === 'localhost') {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      if (registrations.length > 0) {
        Promise.all(registrations.map(r => r.unregister())).then(() => {
          console.log('Unregistered active service worker for local development.');
          caches.keys().then(keys => {
            return Promise.all(keys.map(key => caches.delete(key)));
          }).then(() => {
            window.location.reload();
          });
        });
      }
    });
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('Service Worker registered:', reg.scope))
        .catch(err => console.log('Service Worker registration failed:', err));
    });
  }
}

