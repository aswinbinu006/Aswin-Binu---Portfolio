import { ColourRevealImage } from './components/ui/ColourRevealImage';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { projects, moreProjects } from './data/projects';
import { internships } from './data/internships';
import { leadershipRoles } from './data/leadership';
import { schoolRecords, universityRecord } from './data/academics';
import { skillGroups } from './data/skills';
import { certificates } from './data/certificates';
import { siteConfig as site } from './data/site';

function Skill({ name }: { name: string }) {
  const id = name.toLowerCase().replace(/[. -]/g, '');
  const hasMark = [
    'python',
    'typescript',
    'javascript',
    'scikitlearn',
    'pandas',
    'numpy',
    'react',
    'postgresql',
    'firebase',
    'docker',
    'git',
    'github',
    'vercel',
  ].includes(id);
  return (
    <span>
      {hasMark && (
        <img
          alt=""
          loading="lazy"
          decoding="async"
          width="25"
          height="25"
          src={'/assets/tech/' + id + '.svg'}
        />
      )}
      {name}
    </span>
  );
}

function useMedia(condition: string) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const query = matchMedia(condition);
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [condition]);
  return enabled;
}
function Work() {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="case-grid">
        {projects.map((p) => (
          <article key={p.id}>
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            {p.cardImage && (
              <a href={p.liveUrl || p.githubUrl}>
                <img
                  loading="lazy"
                  decoding="async"
                  src={p.cardImage.src}
                  alt={p.cardImage.alt + (p.liveUrl ? ' — open live demo' : ' — open GitHub repository')}
                />
              </a>
            )}
            <p>
              <strong>Problem</strong> {p.problem}
            </p>
            <div className="stack">
              {p.stack.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <ul>
              {p.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {p.outcome && <p>{p.outcome}</p>}
            <div className="case-links">
              <a href={p.githubUrl} aria-label={'GitHub for ' + p.title}>
                GitHub
              </a>
              {p.liveUrl && (
                <a href={p.liveUrl} aria-label={'Live Demo of ' + p.title}>
                  Live Demo
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <details>
        <summary>More projects</summary>
        <div className="extras">
          {moreProjects.map((p) => (
            <article key={p.id}>
              <h3>{p.title}</h3>
              {p.cardImage && <img loading="lazy" src={p.cardImage.src} alt={p.cardImage.alt} />}
              <div className="case-links">
                <a href={p.githubUrl}>GitHub</a>
                {p.liveUrl && <a href={p.liveUrl}>Live Demo</a>}
              </div>
            </article>
          ))}
        </div>
      </details>
    </section>
  );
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
                  if (data.get('botcheck') || status === 'Sending…') return;
                  data.delete('botcheck');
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
                    const response = await fetch('https://api.web3forms.com/submit', {
                      method: 'POST',
                      body: data,
                    });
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
                <input type="text" name="botcheck" autoComplete="off" tabIndex={-1} hidden />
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
          {status} {isError && <a href={'mailto:' + site.email}>Email me directly</a>}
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
        <small>
          © {new Date().getFullYear()} {site.name}
        </small>
        <a href="#home">Back to top</a>
      </footer>
    </section>
  );
}

function RecordGroup({ mobile, title, children }: { mobile: boolean; title: string; children: ReactNode }) {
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

  const credential = (c: (typeof certificates)[number]) => (
    <details className="award" key={c.id}>
      <summary>
        <span>
          {c.title}
          <small>
            {c.issuer} · {c.issueDate}
          </small>
        </span>
        <span aria-hidden="true" className="preview-label">
          Preview
        </span>
      </summary>
      {c.image && <ColourRevealImage src={c.image.src} alt={c.title + ' certificate'} />}
      <div className="credential-links">
        <a href={c.documentUrl} target="_blank" rel="noreferrer">
          View certificate
        </a>
        {c.credentialUrl?.startsWith('https://') && (
          <a href={c.credentialUrl} target="_blank" rel="noreferrer">
            Verify credential
          </a>
        )}
      </div>
    </details>
  );
  return (
    <>
      <Work />
      <section id="internships">
        <h2>
          Experience <span>&amp;</span> Academics
        </h2>
        <div className="experience-list">
          <article>
            <img loading="lazy" decoding="async" src={job.logo?.src} alt="" />
            <div>
              <h3>{job.role}</h3>
              <span className="organization">{job.company}</span>
              <RecordGroup mobile={mobile} title="Internship details">
                <ul>
                  {job.bullets?.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <a href={job.certificateUrl} target="_blank" rel="noreferrer">
                  Internship certificate
                </a>
                <a href={job.letterOfRecommendationUrl} target="_blank" rel="noreferrer">
                  Recommendation letter
                </a>
              </RecordGroup>
            </div>
            <small>
              {job.period} · {job.workMode}
            </small>
          </article>
          {leadershipRoles.map((r) => (
            <article key={r.id}>
              <img loading="lazy" decoding="async" alt="" src={r.logo} />
              <div>
                <h3>{r.title}</h3>
                <span className="organization">{r.organization}</span>
                <RecordGroup mobile={mobile} title="Responsibilities">
                  <p>{r.description}</p>
                </RecordGroup>
              </div>
              <small>{r.period}</small>
            </article>
          ))}

          <div className="academics-block">
            <h3>B.Tech CSE (AI &amp; ML)</h3>
            <p>SIT Nagpur · 2024–2028 (Expected)</p>
            <strong>CGPA 7.58/10 through Sem IV</strong>
            <details className="academic-disclosure">
              <summary>
                <span className="summary-label">Academic results</span>
              </summary>
              {universityRecord.semesters.filter(sem => sem.sgpa != null).map(sem => (
                <details key={sem.label} className="academic-disclosure subject-results" name="subject-results">
                  <summary>
                    {sem.label.replace('Sem ', 'Semester ')}
                    <strong>{sem.sgpa?.toFixed(2)} SGPA</strong>
                  </summary>
                  <table aria-label={sem.label + ' subjects'}>
                    <thead>
                      <tr><th scope="col">Subject</th><th scope="col">Grade</th><th scope="col">Credits</th></tr>
                    </thead>
                    <tbody>
                      {sem.subjects.map(item => (
                        <tr key={item.name}>
                          <th scope="row">{item.name}</th>
                          <td>{item.grade}</td>
                          <td>{item.credits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              ))}
              {(['10th', '12th'] as const).map(key => {
                const record = schoolRecords[key];
                const label = key === '10th' ? 'Class X' : 'Class XII';
                return (
                  <details key={key} className="academic-disclosure subject-results" name="subject-results">
                    <summary>
                      {label}
                      <strong>{record.overallScore.replace('.0%', '%')}</strong>
                    </summary>
                    <table aria-label={label + ' subject marks'}>
                      <thead>
                        <tr><th scope="col">Subject</th><th scope="col">Marks</th><th scope="col">Grade</th></tr>
                      </thead>
                      <tbody>
                        {record.subjects.map(item => (
                          <tr key={item.subject}>
                            <th scope="row">{item.subject}</th>
                            <td>{item.marks}/{item.max}</td>
                            <td>{item.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                );
              })}
            </details>
          </div>
        </div>
      </section>

      <section id="publication">
        <h2>Publication</h2>
        <article>
          <h3>Enhancing Conversational AI with Emotion Recognition: A Multimodal Approach</h3>
          <p>2025 IEEE Madhya Pradesh Section Conference (MPCON), Aug 2025</p>
          <p>As co-author, I led manuscript drafting, structuring and editing.</p>
          <div>
            <a href="https://doi.org/10.1109/MPCON66082.2025.11256758">DOI</a>
          </div>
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
        {certificates.slice(0, 3).map(credential)}
        <details>
          <summary>Other certificates</summary>
          {certificates.slice(3).map(credential)}
        </details>
      </section>

      <Contact />
    </>
  );
}
