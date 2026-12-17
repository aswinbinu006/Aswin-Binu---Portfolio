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
    const portrait = main.querySelector<HTMLElement>('.portrait');
    const target = main.querySelector<HTMLElement>('.about-media');
    const home = main.querySelector<HTMLElement>('#home');
    let travel = { x: 0, y: 0, scale: 1, distance: 1 };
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
        if (portrait && target && home) {
          // Measure the destination in document coordinates, independent of the current transform.
          const end = target.getBoundingClientRect();
          const start = home.getBoundingClientRect();
          travel = {
            x: end.left + end.width / 2 - (start.left + start.width / 2),
            y: end.bottom - start.bottom,
            scale: end.width / Math.max(1, portrait.offsetWidth),
            distance: Math.max(1, start.height - 88),
          };
        }
        dirty = false;
      }
      if (portrait && home) {
        const progress = clamp(top / travel.distance);
        const move = clamp((progress - .12) / .49);
        const ease = move * move * (3 - 2 * move);
        const scale = 1 + (travel.scale - 1) * (Math.abs(travel.x) < 1 ? progress : ease);
        portrait.style.transform = `translate3d(calc(-50% + ${travel.x * ease}px),${travel.y * progress}px,0) scale(${scale})`;
        home.style.setProperty('--departure', String(clamp(progress / .25)));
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
      if (!enabled) {
        portrait?.style.removeProperty('transform');
        home?.style.removeProperty('--departure');
      }
      invalidate();
    };
    const changes = new MutationObserver(records => {
      if (records.some(record => !(record.target instanceof SVGElement))) refresh();
    });
    changes.observe(main, {childList: true, subtree: true});
    changes.observe(root, {attributes: true, attributeFilter: ['data-motion']});
    const size = new ResizeObserver(invalidate);
    size.observe(main);
    if (target) size.observe(target);
    if (portrait) size.observe(portrait);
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
      portrait?.style.removeProperty('transform');
      home?.style.removeProperty('--departure');
    };
  }, []);
}
