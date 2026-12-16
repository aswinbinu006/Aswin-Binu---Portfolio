import { useRef, type ImgHTMLAttributes, type PointerEvent } from 'react';

type Props = Pick<ImgHTMLAttributes<HTMLImageElement>, 'srcSet' | 'sizes' | 'width' | 'height' | 'fetchPriority'> & {
  src: string;
  alt: string;
  className?: string;
  linked?: boolean;
};

// Both layers share the same responsive source so the reveal stays registered.
export function ColourRevealImage({src, alt, className = '', linked, ...props}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const frame = ref.current;
    if (!frame || e.pointerType === 'touch') return;
    const rect = frame.getBoundingClientRect();
    frame.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
    frame.style.setProperty('--my', (e.clientY - rect.top) + 'px');
  };
  const loading = props.fetchPriority === 'high' ? 'eager' : 'lazy';
  return (
    <span ref={ref} className={'reveal-frame ' + className} onPointerEnter={move} onPointerMove={move}
      tabIndex={linked ? undefined : 0}>
      <img {...props} className="mono" loading={loading} decoding="async" src={src} alt={alt} />
      <img {...props} className="colour" loading={loading} decoding="async" src={src} alt="" aria-hidden="true" />
    </span>
  );
}
