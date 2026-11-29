import { useEffect, useId, useRef, useState } from 'react';
import { navSections } from '../data/navigation';
import '../Styles/SiteNav.css';

function NavLinks({ activeSection, onNavigate, resumeUrl, onAfterNavigate }) {
  function handleClick(event, sectionId) {
    event.preventDefault();
    onNavigate(sectionId);
    onAfterNavigate?.();
  }

  return (
    <ul className="site-nav-links">
      {navSections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            onClick={(event) => handleClick(event, section.id)}
            aria-current={activeSection === section.id ? 'true' : undefined}
          >
            {section.label}
          </a>
        </li>
      ))}
      {resumeUrl && (
        <li>
          <a className="site-nav-resume" href={resumeUrl} target="_blank" rel="noreferrer" onClick={() => onAfterNavigate?.()}>
            Résumé <span aria-hidden="true">↗</span>
          </a>
        </li>
      )}
    </ul>
  );
}

export function NavControls({ theme, onToggleTheme, isAudioEnabled, onToggleAudio, onOpenAdmin }) {
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <div className="site-nav-controls" role="group" aria-label="Display and sound">
      <button
        className="icon-button"
        type="button"
        onClick={onToggleTheme}
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
      >
        <span aria-hidden="true">{theme === 'light' ? '◐' : '☼'}</span>
      </button>
      <button
        className="icon-button audio-toggle"
        type="button"
        onClick={onToggleAudio}
        aria-label={isAudioEnabled ? 'Mute sounds' : 'Unmute sounds'}
        title={isAudioEnabled ? 'Mute sounds' : 'Unmute sounds'}
        data-audio-state={isAudioEnabled ? 'on' : 'off'}
      >
        <span className="audio-toggle-label">{isAudioEnabled ? 'Sound on' : 'Sound off'}</span>
      </button>
      {onOpenAdmin && (
        <button
          className="icon-button admin-mode-button"
          type="button"
          onClick={onOpenAdmin}
          aria-label="Open admin controls"
          title="Open admin controls"
        >
          <span aria-hidden="true">✎</span>
          <span className="admin-mode-label">Edit</span>
        </button>
      )}
    </div>
  );
}

/**
 * The fixed top bar. On wide screens it shows the links inline; below 901px
 * the links and controls live in a menu sheet. On the desktop home page it
 * hides once the hero docks, because the sidebar nav takes over.
 */
export function SiteNavBar({ fullName, isHidden, onNavigateTop, ...navProps }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuId = useId();
  const barRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeOnOutsideClick = (event) => {
      if (barRef.current && !barRef.current.contains(event.target)) setIsMenuOpen(false);
    };
    const closeOnWide = (event) => {
      if (event.matches) setIsMenuOpen(false);
    };
    const wideViewport = window.matchMedia('(min-width: 901px)');

    window.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    wideViewport.addEventListener('change', closeOnWide);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      wideViewport.removeEventListener('change', closeOnWide);
    };
  }, [isMenuOpen]);

  return (
    <header
      ref={barRef}
      className={`site-nav-bar${isHidden ? ' is-hidden' : ''}${isMenuOpen ? ' is-menu-open' : ''}`}
      inert={isHidden ? true : undefined}
    >
      <div className="site-nav-bar-inner">
        <a
          className="site-nav-brand"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setIsMenuOpen(false);
            onNavigateTop();
          }}
        >
          {fullName}
        </a>
        <nav className="site-nav-inline" aria-label="Sections">
          <NavLinks {...navProps} />
        </nav>
        <div className="site-nav-inline-controls">
          <NavControls {...navProps} />
        </div>
        <button
          ref={menuButtonRef}
          className="site-nav-menu-button"
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="site-nav-menu-icon" aria-hidden="true"><i /><i /></span>
          {isMenuOpen ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id={menuId} className="site-nav-sheet glass-panel" hidden={!isMenuOpen}>
        <nav aria-label="Sections">
          <NavLinks {...navProps} onAfterNavigate={() => setIsMenuOpen(false)} />
        </nav>
        <NavControls {...navProps} />
      </div>
    </header>
  );
}

/** Nav shown inside the docked hero sidebar on desktop (audit F1 and F11). */
export function SiteNavSidebar(navProps) {
  return (
    <div className="site-nav-sidebar">
      <nav aria-label="Sections">
        <NavLinks {...navProps} />
      </nav>
      <NavControls {...navProps} />
    </div>
  );
}
