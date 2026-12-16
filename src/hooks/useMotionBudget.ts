import { useEffect } from 'react';

// Sample only during the intro and scrolling. Stop decorative motion for this
// visit after repeated slow frames, ignoring isolated scheduling stalls.
export function useMotionBudget() {
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'limited') return;
    let frame = 0;
    let previous = 0;
    let slow = 0;
    let until = 0;
    const sample = (time: number) => {
      frame = 0;
      if (document.hidden || time > until) {
        previous = slow = 0;
        return;
      }
      if (previous) slow = time - previous > 1000 / 24 ? slow + 1 : 0;
      if (slow >= 3) {
        root.dataset.motion = 'limited';
        window.removeEventListener('scroll', sampleScroll);
        return;
      }
      previous = time;
      frame = requestAnimationFrame(sample);
    };
    const start = (duration: number) => {
      until = Math.max(until, performance.now() + duration);
      if (!frame) frame = requestAnimationFrame(sample);
    };
    const sampleScroll = () => start(300);
    if (document.querySelector('.intro')) start(4800);
    window.addEventListener('scroll', sampleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', sampleScroll);
    };
  }, []);
}
