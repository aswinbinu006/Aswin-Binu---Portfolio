import { InteractiveGrid } from '@/components/ui/interactive-grid';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { ColourRevealImage } from './components/ui/ColourRevealImage';
import { useSpatialScroll } from './hooks/useSpatialScroll';
import { Component, lazy, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { useMotionBudget } from './hooks/useMotionBudget';
import { useReferralTracking } from './lib/analytics';
import { siteConfig as site } from './data/site';
import logo from '../logo.webp';

const loadDetails = () => import('./Details');
const Details = lazy(loadDetails);
const links = {
  about: 'About',
  projects: 'Work',
  internships: 'Experience and Academics',
  skills: 'Technical skills',
  credentials: 'Certificates',
  contact: 'Contact',
};

const shellSections = [
  ['projects', 'Projects'],
  ['internships', 'Experience and Academics'],
  ['skills', 'Technical skills'],
  ['credentials', 'Certificates'],
  ['contact', 'Get in touch'],
] as const;

function DetailsShells({ loading }: { loading?: boolean }) {
  return (
    <>
      {shellSections.map(([id, heading], idx) => (
        <section id={id} key={id} className="anchor-shell">
          <h2>{heading}</h2>
          {loading && idx === 0 && <p role="status">Loading work…</p>}
        </section>
      ))}
    </>
  );
}

class DetailsBoundary extends Component<
  { children: ReactNode; onRetry: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <section id="projects" className="anchor-shell">
          <h2>Projects</h2>
          <p role="alert">Unable to load the remaining sections. Check your connection and try again.</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRetry();
            }}
          >
            Retry loading
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

function Intro() {
  const [visible, setVisible] = useState(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    return !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      (!location.hash || navigation?.type === 'reload');
  });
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
      if (['Escape', 'Enter', 'Tab', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) interrupt();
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
        <image href={logo} width="1750" height="860" mask="url(#ink)" style={{ filter: 'brightness(0) invert(1)' }} />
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
  const [ready, load] = useState(Boolean(location.hash));
  const [retryKey, setRetryKey] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const about = useRef<HTMLElement>(null);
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


  const prepareDetails = () => {
    loadDetails();
    load(true);
  };

  useEffect(() => {
    if (ready) loadDetails();
  }, [ready]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadDetails();
          load(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px', threshold: 0.01 }
    );
    if (about.current) observer.observe(about.current);

    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menu) {
        open(false);
        trigger.current?.focus();
      }
    };
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("header")) open(false);
    };
    document.addEventListener("pointerdown", dismiss);
    const jump = () => {
      if (location.hash && location.hash !== '#home') {
        loadDetails();
        load(true);
      }
    };
    window.addEventListener('keydown', close);
    window.addEventListener('hashchange', jump);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', close);
      window.removeEventListener('hashchange', jump);
    };
  }, [menu]);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const press = (event: MouseEvent) => {
      if (!event.detail || reduce.matches || document.documentElement.dataset.motion === 'limited') return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('input, textarea, select, label, .intro')) return;
      const control = target.closest('a, button, summary');
      if (!control && (target.closest('p, h1, h2, h3, h4, li, small') || window.getSelection()?.toString())) return;
      const mark = document.createElement('div');
      mark.className = 'surface-press';
      mark.style.left = event.clientX + 'px';
      mark.style.top = event.clientY + 'px';
      document.body.append(mark);
      const pulse = mark.animate([
        { transform: 'scale(.5)', opacity: 1 },
        { transform: control ? 'scale(1.55)' : 'scale(2)', opacity: 0 },
      ], { duration: 340, easing: 'cubic-bezier(.18,.7,.32,1)' });
      pulse.onfinish = pulse.oncancel = () => mark.remove();
    };
    document.addEventListener('click', press, true);
    return () => document.removeEventListener('click', press, true);
  }, []);

  return (
    <>
      <Analytics />
      <Intro />
      <header onBlur={e => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) open(false);
      }}>
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <a href="#home" onClick={() => open(false)}>
          <img className="logo" width="600" height="300" src={logo} alt="Aswin Binu home" />
        </a>
        <button className="phone-trigger" type="button" aria-haspopup="dialog" aria-controls="phone-menu"
          onClick={() => {
            mobileMenu.current?.showModal();
            prepareDetails();
          }}>Menu</button>
        <button className="menu-toggle" ref={trigger} type="button" aria-expanded={menu} aria-controls="nav" onClick={() => open(!menu)}>
          {menu ? 'Close' : 'Menu'}
        </button>
        <nav
          id="nav" aria-label="Sections"
          className={menu ? 'open' : ''}
          onMouseEnter={prepareDetails}
          onFocus={prepareDetails}
          onClick={() => {
            open(false);
            prepareDetails();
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
        <nav aria-label="Portfolio sections" onClick={event => {
          if (event.target instanceof Element && event.target.closest('a')) mobileMenu.current?.close();
        }}>
          <a href="#home">Home</a>
          {Object.entries(links).map(([id, label]) => (
            <a key={id} href={'#' + id}>{id === 'projects' ? 'Projects' : label}</a>
          ))}
          <a href={site.resumeUrl} target="_blank" rel="noreferrer">Resume</a>
        </nav>
      </dialog>
      <main id="main-content" tabIndex={-1}>
        <InteractiveGrid />
        <section id="home">
          <ColourRevealImage
            className="portrait"
            width="960"
            height="1200"
            alt="Aswin Binu"
            src="/assets/portrait-colour-960.webp"
            srcSet="/assets/portrait-colour-480.webp 480w, /assets/portrait-colour-960.webp 960w"
            sizes="(max-width:760px) 88vw, 44vw"
            fetchPriority="high"
          />
          <h1>
            <span>Aswin</span> <span>Binu</span>
          </h1>
          <a className="available" href="#contact" onMouseEnter={prepareDetails} onFocus={prepareDetails} onClick={prepareDetails}>
            Open to work
          </a>
          <div className="baseline">
            <p>
              Computer Science student at SIT Nagpur
              <br />I build machine learning tools and web apps.
            </p>
            <a href="#projects" onMouseEnter={prepareDetails} onFocus={prepareDetails} onClick={prepareDetails}>
              View work
            </a>
          </div>
        </section>
        <section id="about" ref={about}>
          <div className="about-media">
            <ColourRevealImage
              className="about-portrait"
              width="780"
              height="900"
              alt="Aswin Binu"
              src="/assets/about-colour-960.webp"
              srcSet="/assets/about-colour-480.webp 480w, /assets/about-colour-960.webp 960w"
              sizes="(max-width:760px) 88vw, 44vw"
            />
          </div>
          <div>
            <h2>About</h2>
            <p>
              I study computer science at SIT Nagpur. I’m interested in machine learning and building web apps that help students
              decide what to study.
            </p>
            <p>
              At Maincrafts Technology, I built and tested prediction models. After serving as CSI Event Manager, I was elected Chair of the IEEE Student Branch at SIT Nagpur.
            </p>
            <a href="#internships" onMouseEnter={prepareDetails} onFocus={prepareDetails} onClick={prepareDetails}>
              View experience and academics
            </a>
          </div>
        </section>
        {ready ? (
          <DetailsBoundary key={retryKey} onRetry={() => setRetryKey((k) => k + 1)}>
            <Suspense fallback={<DetailsShells loading />}>
              <Details />
            </Suspense>
          </DetailsBoundary>
        ) : (
          <DetailsShells />
        )}
      </main>
    </>
  );
}
