import { useState } from 'react';
import { contactLinks, profile, skillGroups } from '../data/portfolioData';
import '../Styles/HomeSections.css';

const emailLink = contactLinks.find((link) => link.href.startsWith('mailto:'));
const emailAddress = emailLink?.href.replace(/^mailto:/, '') ?? '';
const contactButtonLabels = { Email: 'Email me', LinkedIn: 'LinkedIn', GitHub: 'GitHub' };
const contactOrder = ['Email', 'LinkedIn', 'GitHub'];
const orderedContactLinks = [...contactLinks].sort((first, second) => contactOrder.indexOf(first.label) - contactOrder.indexOf(second.label));

function isExternal(href) {
  return /^https?:/.test(href);
}

/** About + Skills, merged (audit F3 and F5). */
export function AboutSkills() {
  return (
    <section id="about" className="section about-section" aria-labelledby="about-title">
      <div className="about-card glass-panel scroll-reveal section-card-reveal">
        <div className="about-card-copy reveal-item" style={{ '--reveal-index': 1 }}>
          <p className="eyebrow">01 · about</p>
          <h2 id="about-title">A people-first way of building.</h2>
          {profile.bio.map((paragraph) => <p className="about-bio" key={paragraph}>{paragraph}</p>)}
        </div>
        <div className="about-skills reveal-item" style={{ '--reveal-index': 2 }} aria-labelledby="skills-title">
          <h3 id="skills-title" className="panel-label">Skills &amp; tools</h3>
          <dl className="skill-groups">
            {skillGroups.map((group, index) => (
              <div className="skill-group reveal-item" style={{ '--reveal-index': index + 3 }} key={group.label}>
                <dt>{group.label}</dt>
                <dd>
                  <ul className="skill-row">
                    {group.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function getHighlights(timeline) {
  return timeline
    .filter((item) => item.highlight)
    .sort((first, second) => first.highlight.rank - second.highlight.rank)
    .slice(0, 4);
}

/** Dated achievement cards that replace the autoplay carousel (audit F7). */
export function Highlights({ timeline, onOpenPage }) {
  const highlights = getHighlights(timeline);

  return (
    <section id="highlights" className="section highlights-section" aria-labelledby="highlights-title">
      <div className="section-intro scroll-reveal">
        <p className="eyebrow">03 · highlights</p>
        <h2 id="highlights-title">Early wins and milestones.</h2>
      </div>
      <ol className="highlight-cards mobile-swiper reveal-group" tabIndex={0} aria-label="Highlights, scroll sideways for more">
        {highlights.map((item, index) => (
          <li className="highlight-card glass-panel reveal-item" style={{ '--reveal-index': index }} key={item.id}>
            {item.image && (
              <div className="highlight-card-media">
                <img src={item.image} alt={item.alt || ''} loading="lazy" />
              </div>
            )}
            <div className="highlight-card-body">
              <p className="highlight-card-meta">
                <span>{item.highlight.event}</span>
                {item.date && <time>{item.date}</time>}
              </p>
              <h3>{item.highlight.result}</h3>
            </div>
          </li>
        ))}
      </ol>
      <div className="scroll-reveal">
        <button className="section-page-link highlights-more" type="button" onClick={onOpenPage}>
          Full journey <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}

/** Labelled contact buttons with the address visible (audit F9). */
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
    <section id="contact" className="section contact-section" aria-labelledby="contact-title">
      <div className="contact-card glass-panel scroll-reveal section-card-reveal">
        <p className="eyebrow reveal-item" style={{ '--reveal-index': 1 }}>04 · get in touch</p>
        <h2 id="contact-title" className="reveal-item" style={{ '--reveal-index': 2 }}>Let&apos;s make something meaningful.</h2>
        <p className="reveal-item" style={{ '--reveal-index': 3 }}>I&apos;m always open to conversations about AI engineering, creative technology, and opportunities to grow.</p>
        {emailAddress && (
          <p className="contact-email reveal-item" style={{ '--reveal-index': 4 }}>
            <a href={emailLink.href}>{emailAddress}</a>
            <button className="contact-copy-button" type="button" onClick={copyEmail}>
              {copyState === 'copied' ? 'Copied' : 'Copy'}
            </button>
            <span className="visually-hidden" role="status">
              {copyState === 'copied' ? 'Email address copied' : copyState === 'failed' ? 'Copy failed, select the address instead' : ''}
            </span>
          </p>
        )}
        <div className="contact-links contact-links--labelled reveal-item" style={{ '--reveal-index': 5 }}>
          {orderedContactLinks.map((link) => (
            <a
              key={link.label}
              className={link.label === 'Email' ? 'contact-button contact-button--primary' : 'contact-button'}
              href={link.href}
              {...(isExternal(link.href) ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              <span>{contactButtonLabels[link.label] ?? link.label}</span>
              {isExternal(link.href) && <span aria-hidden="true">↗</span>}
            </a>
          ))}
          {profile.resumeUrl && (
            <a className="contact-button contact-button--resume" href={profile.resumeUrl} target="_blank" rel="noreferrer">
              <span>Résumé (PDF)</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

/** Footer with full name, links and back to top (audit F34). */
export function SiteFooter({ className, onBackToTop }) {
  return (
    <footer className={className}>
      <div className="site-footer-identity">
        <strong>{profile.fullName}</strong>
        <span>© {new Date().getFullYear()} · Built with intention.</span>
      </div>
      <ul className="site-footer-links">
        {orderedContactLinks.map((link) => (
          <li key={link.label}>
            <a href={link.href} {...(isExternal(link.href) ? { target: '_blank', rel: 'noreferrer' } : {})}>{link.label}</a>
          </li>
        ))}
        {profile.resumeUrl && <li><a href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé</a></li>}
      </ul>
      <a
        className="site-footer-top"
        href="#top"
        onClick={(event) => {
          event.preventDefault();
          onBackToTop();
        }}
      >
        Back to top <span aria-hidden="true">↑</span>
      </a>
    </footer>
  );
}
