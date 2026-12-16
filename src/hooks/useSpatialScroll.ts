import { useEffect } from 'react';

// Read untransformed layout coordinates before writing any styles. This also
// works in browsers without CSS view timelines and after lazy sections mount.
export function useSpatialScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const main = document.querySelector('main');
    if (!main) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let nodes: HTMLElement[] = [];
    let positions: {node: HTMLElement; y: number; height: number}[] = [];
    let dirty = true;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    const draw = () => {
      frame = 0;
      const height = window.innerHeight;
      const top = window.scrollY;
      if (dirty) {
        positions = nodes.map(node => {
          let y = 0;
          for (let el: HTMLElement | null = node; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
          return { node, y, height: node.offsetHeight };
        });
        dirty = false;
      }
      for (const position of positions) {
        const {node} = position;
        const y = position.y - top;
        const bottom = y + position.height;
        const enter = clamp((y / height - .48) / .52);
        const leave = node.id === 'home' ? clamp(-y / (height * .65)) : clamp((.52 - bottom / height) / .52);


        const value = (enter * enter - leave * leave).toFixed(3);
        if (node.style.getPropertyValue('--depth') !== value) node.style.setProperty('--depth', value);
      }
    };
    const schedule = () => {
      if (nodes.length && !frame) frame = requestAnimationFrame(draw);
    };
    const invalidate = () => { dirty = true; schedule(); };
    const refresh = () => {
      const enabled = !reduced.matches && root.dataset.motion !== 'limited';
      nodes = enabled ? Array.from(main.querySelectorAll<HTMLElement>(
        'section:not(.anchor-shell), #internships article, .skill'
      )) : [];
      root.classList.toggle('spatial', enabled);
      invalidate();
    };
    const changes = new MutationObserver(refresh);
    changes.observe(main, {childList: true, subtree: true});
    changes.observe(root, {attributes: true, attributeFilter: ['data-motion']});
    const size = new ResizeObserver(invalidate);
    size.observe(main);
    reduced.addEventListener('change', refresh);
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', invalidate);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      size.disconnect();
      reduced.removeEventListener('change', refresh);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', invalidate);
      root.classList.remove('spatial');
    };
  }, []);
}
