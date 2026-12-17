import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './Portfolio';
import './styles/portfolio.css';

// Keep legacy entries readable by crawlers and make copied browser links use the
// same address as the social card. Preserve referrals and section navigation.
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
if (canonical && ['/', '/index.html', '/portfolio', '/portfolio.html'].includes(location.pathname)) {
  const path = new URL(canonical.href).pathname;
  history.replaceState(history.state, '', path + location.search + location.hash);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
