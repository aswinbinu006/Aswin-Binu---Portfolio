"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InteractiveGridProps extends React.ComponentProps<"svg"> {
  cellSize?: number;
}

// Let CSS tile the lines. Only visited cells need SVG nodes on a long page.
export function InteractiveGrid({cellSize, className, ...props}: InteractiveGridProps) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  React.useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let active: SVGRectElement | null = null;
    const fading = new Map<string, SVGRectElement>();
    let frame = 0;
    let x = 0, y = 0;
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      const cell = active;
      active = null;
      if (cell) {
        const key = cell.dataset.position!;
        fading.set(key, cell);
        const fade = cell.animate([{opacity: .15}, {opacity: 0}], {duration: 850, easing: 'ease-out'});
        fade.onfinish = () => {
          if (fading.get(key) === cell) fading.delete(key);
          cell.remove();
        };
      }
    };
    const draw = () => {
      frame = 0;
      const bounds = svg.getBoundingClientRect();
      const step = cellSize || parseFloat(getComputedStyle(svg).strokeWidth);
      if (!(step > 0)) return;
      const start = (bounds.width - step) / 2;
      const left = start + Math.floor((x - bounds.left - start) / step) * step;
      const top = Math.floor((y - bounds.top) / step) * step;
      if (active && active.x.baseVal.value === left && active.y.baseVal.value === top) return;
      leave();
      active = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      const key = left + "," + top;
      fading.get(key)?.remove();
      fading.delete(key);
      active.dataset.position = key;
      active.setAttribute("x", String(left));
      active.setAttribute('y', String(top));
      active.setAttribute('width', String(step));
      active.setAttribute('height', String(step));
      active.setAttribute('opacity', '.15');
      svg.append(active);
    };
    const move = (e: PointerEvent) => {
      if (motion.matches || e.pointerType === 'touch' || document.documentElement.dataset.motion === 'limited') return leave();
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    parent.addEventListener('pointermove', move);
    parent.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', leave, {passive:true});
    return () => {
      parent.removeEventListener('pointermove', move);
      parent.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', leave);
      cancelAnimationFrame(frame);
      svg.replaceChildren();
    };
  }, [cellSize]);
  return <svg ref={svgRef} data-slot="interactive-grid" aria-hidden="true" fill="currentColor"
    className={cn('interactive-grid', className)} {...props} />;
}
export default InteractiveGrid;
