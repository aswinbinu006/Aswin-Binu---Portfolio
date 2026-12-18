import { InteractiveGrid } from '@/components/ui/interactive-grid';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useSpatialScroll } from './hooks/useSpatialScroll';
import { useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { useMotionBudget } from './hooks/useMotionBudget';
import { useReferralTracking } from './lib/analytics';
import { siteConfig as site } from './data/site';
import Details from './Details';

const logo = '/logo.webp';
const links = {
  about: 'About',
  projects: 'Work',
  internships: 'Experience and Academics',
  publication: 'Publication',
  skills: 'Technical skills',
  credentials: 'Certificates',
  contact: 'Contact',
};

function Intro() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    setVisible(
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        (!location.hash || navigation?.type === 'reload'),
    );
  }, []);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (leaving) {
      const finishTimer = window.setTimeout(() => setVisible(false), 300);
      return () => window.clearTimeout(finishTimer);
    }
    const interrupt = () => {
      if (leaving) return;
      setLeaving(true);
    };
    const autoTimer = window.setTimeout(() => setVisible(false), 4800);
    const onKey = (e: KeyboardEvent) => {
      if (
        ['Escape', 'Enter', 'Tab', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(
          e.key,
        )
      )
        interrupt();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchmove', interrupt, { passive: true });
    return () => {
      window.clearTimeout(autoTimer);

      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchmove', interrupt);
    };
  }, [visible, leaving]);

  if (!visible) return null;
  const triggerExit = () => {
    if (leaving) return;
    setLeaving(true);
  };

  return (
    <div className={leaving ? 'intro leaving' : 'intro'} onClick={triggerExit}>
      <svg viewBox="0 0 1750 860" aria-label="AB" role="img">
        <mask id="ink">
          <g stroke="white" strokeWidth="56" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path className="s1" pathLength="1000" d="M258 742 Q545 395 865 134 Q705 420 594 748" />
            <path className="s2" pathLength="1000" d="M304 608 Q590 488 896 372" />
            <path className="s3" pathLength="1000" d="M1028 276 Q905 455 748 668" />
            <path
              className="s4"
              pathLength="1000"
              d="M962 344 C1355 245 1345 345 912 492 C1260 410 1275 590 910 725 C635 815 595 705 835 610 Q1250 445 1618 398"
            />
            <circle cx="1332" cy="556" r="50" fill="white" stroke="none" />
          </g>
        </mask>
        <image
          href={logo}
          width="1750"
          height="860"
          mask="url(#ink)"
          style={{ filter: 'brightness(0) invert(1)' }}
        />
      </svg>
      <button type="button" onClick={triggerExit}>
        Enter portfolio
      </button>
    </div>
  );
}

export default function Portfolio() {
  useReferralTracking();
  useMotionBudget();
  useSpatialScroll();
  useSmoothScroll();
  const [menu, open] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const mobileMenu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const phone = matchMedia('(max-width: 760px)');
    const reset = () => {
      mobileMenu.current?.close();
      open(false);
    };
    phone.addEventListener('change', reset);
    return () => phone.removeEventListener('change', reset);
  }, []);

  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menu) {
        open(false);
        trigger.current?.focus();
      }
    };
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('header')) open(false);
    };
    document.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', close);
    };
  }, [menu]);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const press = (event: MouseEvent) => {
      if (!event.detail || reduce.matches || document.documentElement.dataset.motion === 'limited') return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('input, textarea, select, label, .intro')) return;
      const control = target.closest('a, button, summary');
      if (!control && (target.closest('p, h1, h2, h3, h4, li, small') || window.getSelection()?.toString()))
        return;
      const mark = document.createElement('div');
      mark.className = 'surface-press';
      mark.style.left = event.clientX + 'px';
      mark.style.top = event.clientY + 'px';
      document.body.append(mark);
      const pulse = mark.animate(
        [
          { transform: 'scale(.5)', opacity: 1 },
          { transform: control ? 'scale(1.55)' : 'scale(2)', opacity: 0 },
        ],
        { duration: 340, easing: 'cubic-bezier(.18,.7,.32,1)' },
      );
      pulse.onfinish = pulse.oncancel = () => mark.remove();
    };
    document.addEventListener('click', press, true);
    return () => document.removeEventListener('click', press, true);
  }, []);

  return (
    <>
      {typeof window !== 'undefined' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && (
        <Analytics />
      )}
      <Intro />
      <header
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) open(false);
        }}
      >
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <a href="#home" onClick={() => open(false)}>
          <img className="logo" width="600" height="300" src={logo} alt="Aswin Binu home" />
        </a>
        <button
          className="phone-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-controls="phone-menu"
          onClick={() => {
            mobileMenu.current?.showModal();
          }}
        >
          Menu
        </button>
        <button
          className="menu-toggle"
          ref={trigger}
          type="button"
          aria-expanded={menu}
          aria-controls="nav"
          onClick={() => open(!menu)}
        >
          {menu ? 'Close' : 'Menu'}
        </button>
        <nav
          id="nav"
          aria-label="Sections"
          className={menu ? 'open' : ''}
          onClick={() => {
            open(false);
          }}
        >
          {menu && <a href="#home">Home</a>}
          {Object.entries(links).map(([id, label]) => (
            <a href={'#' + id} key={id}>
              {label}
            </a>
          ))}
          <a href={site.resumeUrl} target="_blank" rel="noreferrer">
            Resume
          </a>
        </nav>
      </header>
      <dialog id="phone-menu" ref={mobileMenu} aria-label="Site menu" data-lenis-prevent="">
        <button type="button" onClick={() => mobileMenu.current?.close()}>
          Close <span aria-hidden="true">×</span>
        </button>
        <nav
          aria-label="Portfolio sections"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) mobileMenu.current?.close();
          }}
        >
          <a href="#home">Home</a>
          {Object.entries(links).map(([id, label]) => (
            <a key={id} href={'#' + id}>
              {id === 'projects' ? 'Projects' : label}
            </a>
          ))}
          <a href={site.resumeUrl} target="_blank" rel="noreferrer">
            Resume
          </a>
        </nav>
      </dialog>
      <main id="main-content" tabIndex={-1}>
        <InteractiveGrid />
        <section id="home">
          <div className="portrait">
            <img
              width="960"
              height="1200"
              alt="Aswin Binu"
              src="/assets/portrait-colour-960.webp"
              srcSet="/assets/portrait-colour-480.webp 480w, /assets/portrait-colour-960.webp 960w"
              sizes="(max-width:760px) 78vw, 44vw"
              {...{ fetchpriority: 'high' }}
            />
          </div>
          <h1>
            <span>Aswin</span> <span>Binu</span>
          </h1>
          <a className="available" href="#contact">
            Open to work
          </a>
          <div className="baseline">
            <p>
              <em>{site.role}</em>
              {site.statusChip && <small>{site.statusChip}</small>}
            </p>
            <div className="hero-actions">
              <a href="#projects">View work</a>
              <a href={site.resumeUrl}>Resume</a>
            </div>
          </div>
        </section>
        <section id="about">
          <div className="about-media" aria-hidden="true" />
          <div>
            <h2>About</h2>
            {site.aboutParagraphs.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <a href="#internships">View experience and academics</a>
          </div>
        </section>
        <Details />
      </main>
    </>
  );
}
