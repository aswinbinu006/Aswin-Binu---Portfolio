import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function useSmoothScroll() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let scroll: Lenis | undefined;
    const sync = () => {
      if (reduced.matches || root.dataset.motion === 'limited') {
        scroll?.destroy();
        scroll = undefined;
      } else {
        scroll ??= new Lenis({
          autoRaf: true,
          lerp: 0.115,
          smoothWheel: true,
          syncTouch: false,
          stopInertiaOnNavigate: true,
          prevent: node => node.matches('textarea, select, nav.open'),
        });
      }
    };
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-motion'] });
    reduced.addEventListener('change', sync);
    sync();
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      scroll?.destroy();
    };
  }, []);
}
