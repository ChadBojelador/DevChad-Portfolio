import { useEffect, useState } from 'react';
import Blob from './Blob';
import { navSections } from '../data/navigation';
import { contactLinks, profile, services, skillGroups } from '../data/portfolioData';
import '../Styles/MinimalHome.css';

const heroPhotoSrc = '/profile/chad.webp';
// The hero only uses the round and box shapes: the others crop Chad's hair or chin.
const heroShapes = [0, 4];
const emailLink = contactLinks.find((link) => link.href.startsWith('mailto:'));
const emailAddress = emailLink?.href.replace(/^mailto:/, '') ?? '';
const otherLinks = contactLinks.filter((link) => link !== emailLink);

function isExternal(href) {
  return /^https?:/.test(href);
}

function externalProps(href) {
  return isExternal(href) ? { target: '_blank', rel: 'noreferrer' } : {};
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6Z" />
    </svg>
  );
}

function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mediaQuery = window.matchMedia?.(query);
    if (!mediaQuery) return undefined;
    const onChange = () => setReduced(mediaQuery.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Plain text header: name on the left, section links and the theme switch on the right. */
export function SiteHeader({ activeSection, onNavigate, onNavigateTop, theme, onToggleTheme }) {
  return (
    <header className="mh-top">
      <a
        className="mh-top-name"
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onNavigateTop();
        }}
      >
        {profile.fullName}
      </a>
      <nav aria-label="Main">
        {navSections.map((section) => (
          <a
            key={section.id}
            className={`mh-top-link mh-top-link--${section.id}`}
            href={`#${section.id}`}
            aria-current={activeSection === section.id ? 'location' : undefined}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(section.id);
            }}
          >
            {section.label}
          </a>
        ))}
        <button
          className="mh-theme"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </nav>
    </header>
  );
}

/** Name, role and Chad's photo inside a slowly changing shape. */
export function Hero({ onScrollToSection }) {
  const reduced = usePrefersReducedMotion();
  const [shape, setShape] = useState(0);

  useEffect(() => {
    if (reduced) return undefined;
    const id = window.setInterval(() => setShape((current) => (current + 1) % heroShapes.length), 2600);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <section className="mh-hero" aria-labelledby="hero-title">
      <div className="mh-hero-photo">
        <Blob shape={heroShapes[shape]} image={heroPhotoSrc} alt="Portrait of Chad in a white T-shirt" blend />
      </div>
      <h1 id="hero-title">{profile.fullName}</h1>
      <p className="mh-hero-role">{profile.role}</p>
      {profile.heroLine && <p className="mh-hero-status">{profile.heroLine}</p>}
      <div className="mh-hero-actions">
        <button className="mh-button mh-button--solid" type="button" onClick={() => onScrollToSection('projects')}>View projects</button>
        <button className="mh-button" type="button" onClick={() => onScrollToSection('contact')}>Contact me</button>
        {profile.resumeUrl && <a className="mh-button" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé (PDF)</a>}
      </div>
    </section>
  );
}

/** The bio as one large sentence. */
export function About() {
  const [bio] = profile.bio;
  const marked = 'the decision a user needs to make';
  const [before, after] = bio.includes(marked) ? bio.split(marked) : [bio, null];

  return (
    <section id="about" className="mh-section mh-about" aria-labelledby="about-title">
      <h2 id="about-title" className="visually-hidden">About</h2>
      <p className="mh-intro">
        {after === null ? bio : <>{before}<mark>{marked}</mark>{after}</>}
      </p>
    </section>
  );
}

/** What Chad offers as a freelancer, from `services` in portfolioData.js. */
export function Services({ onOpenPage }) {
  return (
    <section id="services" className="mh-section" aria-labelledby="services-title">
      <h2 id="services-title" className="mh-heading">Services</h2>
      <p className="mh-lede">Freelance work for businesses and organizations.</p>
      <ul className={`mh-services${services.length <= 2 ? ` mh-services--${services.length === 1 ? 'single' : 'pair'}` : ''}`}>
        {services.map((service) => (
          <li className="mh-service" key={service.title}>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            {service.tools?.length > 0 && <p className="mh-service-tools">{service.tools.join(', ')}</p>}
            {service.cta && (service.ctaHref || emailLink) && (
              <a
                className="mh-button mh-button--solid mh-service-cta"
                href={service.ctaHref || `${emailLink.href}?subject=${encodeURIComponent(service.ctaSubject || service.title)}`}
                {...externalProps(service.ctaHref || '')}
                onClick={service.ctaHref?.startsWith('#') && onOpenPage ? (event) => {
                  event.preventDefault();
                  onOpenPage(service.ctaHref);
                } : undefined}
              >
                {service.cta}
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The skills grid. */
export function Skills() {
  return (
    <section id="skills" className="mh-section" aria-labelledby="skills-title">
      <h2 id="skills-title" className="mh-heading">What I use</h2>
      <dl className="mh-skills">
        {skillGroups.map((group) => (
          <div className="mh-skill-group" key={group.label}>
            <dt>{group.label}</dt>
            {group.items.map((item) => <dd key={item}>{item}</dd>)}
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Project list; pointing at a row shows that project inside the shape beside it. */
export function Work({ featured, onOpenStories }) {
  const [active, setActive] = useState(null);
  const current = active === null ? null : featured[active];

  return (
    <section id="projects" className="mh-section" aria-labelledby="projects-title">
      <h2 id="projects-title" className="mh-heading">Selected work</h2>
      <p className="mh-lede">Point at a project to see it. Each one started rough and got better one pass at a time.</p>

      <div className="mh-work">
        <ul onMouseLeave={() => setActive(null)}>
          {featured.map((project, index) => {
            const rowProps = {
              className: 'mh-work-row',
              onMouseEnter: () => setActive(index),
              onFocus: () => setActive(index),
            };
            const body = (
              <>
                <span className="mh-work-title">{project.title}</span>
                <span className="mh-work-role">{project.role}</span>
                <span className="mh-work-text">{project.tagline || project.summary}</span>
                {project.stack?.length > 0 && <span className="mh-work-stack">{project.stack.join(', ')}</span>}
                <span className="mh-work-cta">{project.opensStory ? 'Read the story' : 'View on GitHub ↗'}</span>
              </>
            );
            return (
              <li key={project.id}>
                {project.opensStory ? (
                  <button type="button" {...rowProps} onClick={onOpenStories}>{body}</button>
                ) : (
                  <a href={project.github} {...externalProps(project.github)} {...rowProps}>{body}</a>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mh-work-side" aria-hidden="true">
          <Blob shape={current ? current.shape : 0} image={current?.image} />
          <p>{current ? current.title : 'Pick a project'}</p>
        </div>
      </div>

      <div className="mh-more">
        <button className="mh-button" type="button" onClick={onOpenStories}>All product stories</button>
      </div>
    </section>
  );
}

function getHighlights(timeline) {
  return timeline
    .filter((item) => item.highlight?.showOnHome)
    .sort((first, second) => first.highlight.rank - second.highlight.rank);
}

/** Milestones marked `showOnHome` in the early-chapters timeline; the rest are on Full journey. */
export function Highlights({ timeline, onOpenPage }) {
  const highlights = getHighlights(timeline);

  return (
    <section id="highlights" className="mh-section" aria-labelledby="highlights-title">
      <h2 id="highlights-title" className="mh-heading">Early wins</h2>
      <p className="mh-lede">Hackathons, pitches and the people I learned from.</p>
      <ul className="mh-wins">
        {highlights.map((item) => (
          <li className="mh-win" key={item.id}>
            {item.image && <img src={item.image} alt={item.alt || ''} loading="lazy" />}
            <div className="mh-win-body">
              <h3>{item.highlight.result}</h3>
              <p>{item.highlight.event}{item.date && <> <time>{item.date}</time></>}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mh-more">
        <button className="mh-button" type="button" onClick={onOpenPage}>Full journey</button>
      </div>
    </section>
  );
}

export function Contact() {
  const [copyState, setCopyState] = useState('idle');

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
    window.setTimeout(() => setCopyState('idle'), 2200);
  }

  return (
    <section id="contact" className="mh-contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Have a role or a project in mind?</h2>
      {emailAddress && (
        <>
          <a className="mh-contact-email" href={emailLink.href}>{emailAddress}</a>
          <div>
            <button className="mh-copy" type="button" onClick={copyEmail}>
              {copyState === 'copied' ? 'Copied' : 'Copy address'}
            </button>
            <span className="visually-hidden" role="status">
              {copyState === 'copied' ? 'Email address copied' : copyState === 'failed' ? 'Copy failed, select the address instead' : ''}
            </span>
          </div>
        </>
      )}
      <div className="mh-contact-links">
        {otherLinks.map((link) => <a key={link.label} href={link.href} {...externalProps(link.href)}>{link.label}</a>)}
        {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé (PDF)</a>}
      </div>
    </section>
  );
}

export function SiteFooter({ onBackToTop }) {
  return (
    <footer className="mh-footer">
      <span>© {new Date().getFullYear()} {profile.fullName}</span>
      <a
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onBackToTop();
        }}
      >
        Back to top
      </a>
    </footer>
  );
}
