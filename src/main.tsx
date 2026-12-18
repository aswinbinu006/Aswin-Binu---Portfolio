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

const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
const root = document.getElementById('root')!;
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
