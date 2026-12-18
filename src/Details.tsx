import { ColourRevealImage } from './components/ui/ColourRevealImage';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { projects, moreProjects } from './data/projects';
import { internships } from './data/internships';
import { leadershipRoles } from './data/leadership';
import { academicRows, schoolRecords, universityRecord } from './data/academics';
import { skillGroups } from './data/skills';
import { certificates } from './data/certificates';
import { siteConfig as site } from './data/site';

function Skill({ name }: { name: string }) {
  const aliases: Record<string, string> = {
    'C++': 'cplusplus',
    HTML: 'html5',
    CSS: 'css3',
    'Tailwind CSS': 'tailwindcss',
  };
  const id = aliases[name] || name.toLowerCase().replace(/[. -]/g, '');
  const hasMark = !['xgboost', 'openai', 'recharts'].includes(id);
  return (
    <span tabIndex={0}>
      {hasMark && <img alt="" loading="lazy" decoding="async" width="25" height="25" src={'/assets/tech/' + id + '.svg'} />}
      {name}
    </span>
  );
}

function useMedia(condition: string) {
  const query = useMemo(() => matchMedia(condition), [condition]);
  const [enabled, setEnabled] = useState(query.matches);
  useEffect(() => {
    const update = () => setEnabled(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [query]);
  return enabled;
}
function Work() {
  return <section id="projects">
    <h2>Projects</h2>
    <div className="case-grid">
      {projects.map(p => <article key={p.id}>
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        {p.cardImage && <a href={p.liveUrl || p.githubUrl}><img loading="lazy" decoding="async" src={p.cardImage.src} alt={p.cardImage.alt} /></a>}
        <p><strong>Problem</strong> {p.problem}</p>
        <div className="stack">{p.stack.map(t => <span key={t}>{t}</span>)}</div>
        <ul>{p.points.map(point => <li key={point}>{point}</li>)}</ul>
        {p.outcome && <p>{p.outcome}</p>}
        <div className="case-links">
          <a href={p.githubUrl} aria-label={'GitHub for '+p.title}>GitHub</a>
          {p.liveUrl && <a href={p.liveUrl} aria-label={'Live Demo of '+p.title}>Live Demo</a>}
        </div>
      </article>)}
    </div>
    <details><summary>More projects</summary>
      <div className="extras">{moreProjects.map(p => <article key={p.id}>
        <h3>{p.title}</h3>
        {p.cardImage && <img loading="lazy" src={p.cardImage.src} alt={p.cardImage.alt}/>}
        <div className="case-links"><a href={p.githubUrl}>GitHub</a>{p.liveUrl && <a href={p.liveUrl}>Live Demo</a>}</div>
      </article>)}</div>
    </details>
  </section>
}

function CopyPortfolioLink() {
  const [notice, setNotice] = useState('');
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const url = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (!url) return;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Link copied');
      timer.current = window.setTimeout(() => setNotice(''), 2500);
    } catch {
      setNotice(url);
    }
  };

  return (
    <div className="copy-portfolio">
      <button type="button" onClick={copy} aria-live="polite">
        {notice === 'Link copied' ? notice : 'Copy portfolio link'}
      </button>
      {notice.startsWith('https:') && <p role="status">{notice}</p>}
    </div>
  );
}

function Contact() {
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [invalidField, setInvalidField] = useState<'name' | 'email' | 'message' | null>(null);
  const copyTimerRef = useRef(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  // Keep the existing public Web3Forms destination on hosts without a Vite override.
  const key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '1deada78-38bd-466d-a548-3e01fd66f2ff';

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(site.email ?? '');
      setCopied(true);
      setIsError(false);
      setStatus('Email copied');
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setIsError(true);
      setStatus('Couldn’t copy. Select the address to copy it.');
    }
  };

  return (
    <section id="contact">
      <div className="split">
        <div>
          <h2>Get in touch</h2>
          <p>Contact me about agentic AI and applied machine learning.</p>
          <a href={'mailto:' + site.email}>{site.email}</a>
          <button type="button" onClick={handleCopy}>
            {copied ? 'Email copied' : 'Copy email'}
          </button>
        </div>
        {key && (
          <div className="contact-form-wrap">
            {sent ? (
              <div className="contact-success">
                <p role="status">Thanks for reaching out. I’ll reply to your email.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setStatus('');
                    setIsError(false);
                    setInvalidField(null);
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const data = new FormData(form);
                  const name = String(data.get('name') ?? '').trim();
                  const email = String(data.get('email') ?? '').trim();
                  const body = String(data.get('message') ?? '').trim();

                  if (!name || !email || !body) {
                    setIsError(true);
                    setStatus('Enter your name, email and message.');
                    if (!name) {
                      setInvalidField('name');
                      nameRef.current?.focus();
                    } else if (!email) {
                      setInvalidField('email');
                      emailRef.current?.focus();
                    } else {
                      setInvalidField('message');
                      msgRef.current?.focus();
                    }
                    return;
                  }
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    setIsError(true);
                    setStatus('Enter a valid email address.');
                    setInvalidField('email');
                    emailRef.current?.focus();
                    return;
                  }

                  setInvalidField(null);
                  setIsError(false);
                  setStatus('Sending…');
                  data.set('access_key', key);
                  data.set('name', name);
                  data.set('email', email);
                  data.set('message', body);

                  try {
                    const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
                    if (!response.ok || !(await response.json()).success) throw Error();
                    form.reset();
                    setSent(true);
                    setIsError(false);
                    setStatus('');
                  } catch {
                    setIsError(true);
                    setStatus('Unable to send. Try again or email me directly.');
                  }
                }}
              >
                <label>
                  Name
                  <input
                    ref={nameRef}
                    name="name"
                    required
                    aria-invalid={invalidField === 'name'}
                    onChange={() => invalidField === 'name' && setInvalidField(null)}
                  />
                </label>
                <label>
                  Email
                  <input
                    ref={emailRef}
                    type="email"
                    name="email"
                    required
                    aria-invalid={invalidField === 'email'}
                    onChange={() => invalidField === 'email' && setInvalidField(null)}
                  />
                </label>
                <label>
                  Message
                  <textarea
                    ref={msgRef}
                    name="message"
                    required
                    aria-invalid={invalidField === 'message'}
                    onChange={() => invalidField === 'message' && setInvalidField(null)}
                  />
                </label>
                <button type="submit" disabled={status === 'Sending…'} aria-busy={status === 'Sending…'}>
                  {status === 'Sending…' ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
      {status && (
        <p className="form-feedback" role={isError ? 'alert' : 'status'}>
          {status}
        </p>
      )}
      <footer>
        <a href={site.linkedinUrl} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href={site.githubUrl} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href={site.resumeUrl} target="_blank" rel="noreferrer">
          Resume
        </a>
        <CopyPortfolioLink />
        <small>© {new Date().getFullYear()} {site.name}</small>
        <a href="#home">Back to top</a>
      </footer>
    </section>
  );
}

function RecordGroup({ mobile, title, children }: {mobile: boolean; title: string; children: ReactNode}) {
  if (!mobile) return <>{children}</>;
  return (
    <details className="mobile-record">
      <summary>{title}</summary>
      {children}
    </details>
  );
}

export default function Details() {
  const mobile = useMedia('(max-width: 760px)');
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(certificates[0]);
  const job = internships[0];

  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top) > 120) {
      el.scrollIntoView();
    }
  }, []);

  const localCertDoc = selected.documentUrl;
  const externalCertUrl =
    selected.credentialUrl && !selected.credentialUrl.startsWith('/') ? selected.credentialUrl : undefined;

  const preview = (
          <div id="certificate-preview" className="credential-preview" key={selected.id}>
            {selected.image && <ColourRevealImage src={selected.image.src} alt={selected.image.alt || selected.title} />}
            <div className="credential-meta">
              {selected.credentialId && selected.credentialId !== 'verify.onwingspan.com' && (
                <small>Credential ID: {selected.credentialId}</small>
              )}
              <div className="credential-links">
                {localCertDoc && (
                  <a href={localCertDoc} target="_blank" rel="noreferrer">
                    View certificate
                  </a>
                )}
                {externalCertUrl && (
                  <a href={externalCertUrl} target="_blank" rel="noreferrer">
                    Verify credential
                  </a>
                )}
              </div>
            </div>
          </div>
  );
  return (
    <>
      <Work />
      <section id="internships">
        <h2>Experience <span>&amp;</span> Academics</h2>
        <div className="experience-list">
        <article>
          <img loading="lazy" decoding="async" src={job.logo?.src} alt="" />
          <div>
            <h3>{job.role}</h3>
            <span className="organization">{job.company}</span>
            <RecordGroup mobile={mobile} title="Internship details">
            <ul>{job.bullets?.map(point => <li key={point}>{point}</li>)}</ul>
            <a href={job.certificateUrl} target="_blank" rel="noreferrer">
              Internship certificate
            </a>
            <a href={job.letterOfRecommendationUrl} target="_blank" rel="noreferrer">
              Recommendation letter
            </a>
            </RecordGroup>
          </div>
          <small>{job.period} · {job.workMode}</small>
        </article>
        {leadershipRoles.map((r) => (
          <article key={r.id}>
            <img
              loading="lazy"
              decoding="async"
              alt=""
              src={r.logo}
            />
            <div>
              <h3>{r.title}</h3>
              <span className="organization">{r.organization}</span>
              <RecordGroup mobile={mobile} title="Responsibilities"><p>{r.description}</p></RecordGroup>
            </div>
            <small>{r.period}</small>
          </article>
        ))}

          <div className="academics-block">
            <RecordGroup mobile={mobile} title="School results">
            {!mobile && <h3>School</h3>}
            <p>{schoolRecords['10th'].institution}, {schoolRecords['10th'].location}</p>
            {(['10th', '12th'] as const).map(key => {
              const rec = schoolRecords[key];
              return (
                <article className="result" key={key}>
                  <h4>Class {parseInt(key, 10)} <small>{rec.year}</small></h4>
                  <strong>{rec.overallScore}</strong>
                  <p>{rec.board} · {rec.detailedScore}</p>
                  <details className="academic-disclosure">
                    <summary><span className="summary-label">Subject marks</span></summary>
                    <table aria-label={'Class ' + parseInt(key, 10) + ' marks'}>
                      <thead><tr><th scope="col">Subject</th><th scope="col">Marks</th><th scope="col">Grade</th></tr></thead>
                      <tbody>{rec.subjects.map(sub => (
                        <tr key={sub.subject}><th scope="row">{sub.subject}</th><td>{sub.marks}/{sub.max}</td><td>{sub.grade}</td></tr>
                      ))}</tbody>
                    </table>
                  </details>
                </article>
              );
            })}
            </RecordGroup>
          </div>

          <div className="academics-block">
            {!mobile && <h3>College</h3>}
            {academicRows.filter(row => row.id === 'btech').map(r => (
              <div key={r.id}>
                <strong>{r.stage}</strong>
                <p>{r.institution}, {r.location} ({r.year} {r.yearSub})</p>
                <strong>{r.score} {r.scoreSub}</strong>
              </div>
            ))}
            <RecordGroup mobile={mobile} title="Semester results">
            {universityRecord.semesters.map(sem => (
              <article className="result" key={sem.label}>
                <h4>{sem.label.replace('Sem ', 'Semester ')}</h4>
                <strong>{sem.sgpa != null ? sem.sgpa.toFixed(2) + ' SGPA' : sem.status}</strong>
                <details className="academic-disclosure">
                  <summary><span className="summary-label">{sem.status ? 'Enrolled subjects' : 'Subjects · ' + sem.credits + ' credits'}</span></summary>
                  <table aria-label={sem.label + ' results'}>
                    <thead><tr><th scope="col">Subject</th><th scope="col">{sem.status ? 'Status' : 'Grade'}</th><th scope="col">Credits</th></tr></thead>
                    <tbody>{sem.subjects.map(sub => (
                      <tr key={sub.name}><th scope="row">{sub.name}</th><td>{sub.grade}</td><td>{sub.credits}</td></tr>
                    ))}</tbody>
                  </table>
                </details>
              </article>
            ))}
            </RecordGroup>
          </div>
        </div>
      </section>

      <section id="publication">
        <h2>Publication</h2>
        <article>
          <h3>Enhancing Conversational AI with Emotion Recognition: A Multimodal Approach</h3>
          <p>2025 IEEE Madhya Pradesh Section Conference (MPCON), Aug 2025</p>
          <p>As co-author, I led manuscript drafting, structuring and editing.</p>
          <div><a href="https://doi.org/10.1109/MPCON66082.2025.11256758">DOI</a></div>
          {/* TODO(Aswin) Supply ResearchGate publication URL. */}
        </article>
      </section>

      <section id="skills">
        <h2>Technical skills</h2>
        {skillGroups.map((g) => (
          <div className="skill" key={g.id}>
            <strong>{g.title}</strong>
            <div>
              {g.items.map((name) => (
                <Skill key={name} name={name} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section id="credentials">
        <h2>Certificates</h2>
        <div className="split">
          <div>
            {certificates.map((c) => (
              <div className="credential" key={c.id}>
                <div>
                  {c.title}
                  <small>
                    {c.issuer} · {c.issueDate}
                  </small>
                </div>
                <button
                  type="button"
                  aria-label={(mobile && expanded && selected.id === c.id ? 'Hide ' : 'Preview ') + c.title}
                  aria-pressed={mobile ? undefined : selected.id === c.id}
                  aria-expanded={mobile ? expanded && selected.id === c.id : undefined}
                  onClick={event => {
                    const row = event.currentTarget.closest('.credential');
                    const opening = !expanded || selected.id !== c.id;
                    setSelected(c);
                    if (!mobile) return;
                    setExpanded(opening);
                    if (opening) requestAnimationFrame(() => {
                      if (!row) return;
                      const bounds = row.getBoundingClientRect();
                      if (bounds.top < 80 || bounds.bottom > innerHeight) {
                        row.scrollIntoView({block: 'start', behavior: 'instant'});
                      }
                    });
                  }}
                >
                  {mobile ? expanded && selected.id === c.id ? 'Hide' : 'Preview' : selected.id === c.id ? 'Selected' : 'Preview'}
                </button>
                {mobile && expanded && selected.id === c.id && preview}
              </div>
            ))}
          </div>
          {!mobile && preview}
        </div>
      </section>

      <Contact />
    </>
  );
}
