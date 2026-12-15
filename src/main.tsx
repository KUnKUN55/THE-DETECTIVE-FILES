import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/fonts';
import './styles/index.css';

// Register offline-first Service Worker only in secure production origins with valid JS response
if (
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
) {
  window.addEventListener('load', () => {
    fetch('/sw.js', { cache: 'no-store' })
      .then((res) => {
        const ct = res.headers.get('content-type') ?? '';
        if (res.ok && ct.includes('javascript')) {
          return navigator.serviceWorker.register('/sw.js');
        }
        return undefined;
      })
      .catch(() => undefined);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
