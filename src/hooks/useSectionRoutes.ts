import { useEffect } from 'react';

const sections: Record<string, string> = {
  home: '/', about: '/about', projects: '/projects', internships: '/experience',
  publication: '/publication', skills: '/skills', credentials: '/certificates', contact: '/contact',
};

export function sectionPath(id: string) {
  return sections[id];
}

export function useSectionRoutes() {
  useEffect(() => {
    const entries = Object.entries(sections);
    const byPath = (path: string) => entries.find(([, url]) => url === path);
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    let timer = 0;
    let frame = 0;
    const navigate = (id: string, clicked = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      const url = sections[id] + location.search;
      if (clicked && location.pathname !== sections[id]) history.pushState(null, '', url);
      else history.replaceState(history.state, '', url);
      const smooth = clicked && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.documentElement.dataset.motion !== 'limited';
      el.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
      if (clicked) {
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
    };
    const restore = () => {
      const hash = location.hash.slice(1);
      if (hash === 'main-content') return;
      const legacy = !hash ? undefined : entries.find(([id, path]) => hash === id || hash === path.slice(1));
      navigate(legacy?.[0] ?? byPath(location.pathname)?.[0] ?? 'home');
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.target || link.origin !== location.origin || link.hash || link.hasAttribute('download')) return;
      const route = byPath(link.pathname);
      if (!route) return;
      event.preventDefault();
      navigate(route[0], true);
    };
    const scroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        let path = '/';
        for (const [id, url] of entries) {
          const section = document.getElementById(id);
          if (section && section.getBoundingClientRect().top <= Math.max(110, innerHeight * .35)) path = url;
        }
        if (bottom) path = sections.contact;
        if (path !== location.pathname || location.hash) history.replaceState(history.state, '', path + location.search);
      }, 150);
    };
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(restore); });
    document.addEventListener('click', click);
    window.addEventListener('popstate', restore);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      history.scrollRestoration = previous;
      document.removeEventListener('click', click);
      window.removeEventListener('popstate', restore);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
}
