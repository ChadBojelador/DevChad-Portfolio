import React, { useCallback, useEffect, useRef, useState } from 'react';
import DesignsPage from './Components/DesignsPage';
import DetailPageHeader from './Components/DetailPageHeader';
import ModalDialog from './Components/ModalDialog';
import PortfolioAssistant from './Components/PortfolioAssistant';
import ProductStoriesShowcase from './Components/ProductStoriesShowcase';
import { About, Contact, Hero, Highlights, Services, SiteFooter, SiteHeader, Skills, Work } from './Components/MinimalHome';
import { navSections } from './data/navigation';
import {
  contactLinks,
  earlyChapterRoadmapSettings,
  earlyChapterTimeline,
  projects,
} from './data/portfolioData';
import { enableSmoothWheel, smoothScrollTo } from './utils/smoothScroll';
import './App.css';

const THEME_STORAGE_KEY = 'chad-portfolio-theme';
// Set to true to show the portfolio chat assistant again.
const SHOW_CHAT_ASSISTANT = false;
const chatMascotSrc = '/mascot/chatmascot.webp';
const ginsightsScreens = [
  { src: '/projects/ginsight/ginsight-1.webp', alt: 'GInsights landing screen' },
  { src: '/projects/ginsight/ginsight-2.webp', alt: 'GInsights loan risk advisor screen' },
  { src: '/projects/ginsight/ginsight-3.webp', alt: 'GInsights financial guidance screen' },
  { src: '/projects/ginsight/ginsight-4.webp', alt: 'GInsights recommendation screen' },
];

const detailPageHashes = {
  productStories: '#product-stories',
  earlyChapters: '#early-chapters',
  designs: '#designs',
};

// GInsights is the featured story. It lives here rather than in portfolioData.js because the
// Product stories page lays it out differently from the other projects.
// `shape` picks the shape its picture appears in on the home page (see Components/Blob.jsx).
const storyFeature = {
  id: 'ginsights',
  opensStory: true,
  shape: 1,
  eyebrow: 'Featured story',
  title: 'GInsights in GCash for Business',
  tagline: 'A financial decision partner built into GCash for Business, made for GCash ImaGnation 2026.',
  description: 'Not a dashboard. Not a calculator. A financial decision partner built into GCash for Business. A project for ImaGnation 2026.',
  summary: 'AI-informed financial guidance concept for small businesses.',
  solution: 'The prototype turns business cash-flow information into practical guidance through loan-risk context, a safe payment amount, break-even context, a cash calendar, and clear recommendations.',
  stack: ['Product prototyping', 'JavaScript'],
  metadata: ['GCash ImaGnation 2026', 'FinTech', 'AI-informed guidance'],
  role: 'Project Leader',
  image: '/projects/ginsight/ginsights-prototype.webp',
  imageAlt: 'GInsights prototype on a phone, checking an ₱85,000 loan and suggesting ₱43,000 as the safe amount.',
};

const detailCopy = {
  productStories: {
    eyebrow: 'Selected work · product stories',
    title: 'The stories behind the work.',
    description: 'A dedicated space for the products, experiments, and ideas that are taking shape.',
  },
  earlyChapters: {
    eyebrow: 'Learning in public · early chapters',
    title: 'A roadmap of curiosity.',
    description: 'The people, experiments, and learning moments that are gradually shaping an AI engineering journey.',
  },
  designs: {
    eyebrow: 'Graphic design · selected pieces',
    title: 'Designs made to be worn, posted and printed.',
    description: 'Shirts, posters, pubmats and other graphics, each one shaped around the people and the message behind it.',
  },
};

// Featured projects shown on the home page: GInsights first, then projects marked `featured`.
const homeProjects = [
  storyFeature,
  ...projects.filter((project) => project.featured).map((project) => ({ shape: 4, ...project })),
];

function getRoadmapItems() {
  const direction = earlyChapterRoadmapSettings.direction === 'ascending' ? 1 : -1;
  return earlyChapterTimeline
    .map((item, index) => ({ ...item, id: item.id || `chapter-${index + 1}`, order: Number(item.order) || index + 1 }))
    .sort((first, second) => (first.order - second.order) * direction);
}

function getActivePage() {
  return Object.keys(detailPageHashes).find((page) => detailPageHashes[page] === window.location.hash) ?? 'home';
}

function getInitialSection() {
  const sectionId = window.location.hash.slice(1);
  return navSections.some((section) => section.id === sectionId) ? sectionId : null;
}

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  } catch {
    // Storage can be unavailable (private mode); fall back to light.
  }
  // New visitors start in light mode, whatever their system setting.
  return 'light';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activePage, setActivePage] = useState(getActivePage);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [pendingSection, setPendingSection] = useState(getInitialSection);

  const scrollToSection = useCallback((sectionId, { immediate = false } = {}) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const offset = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    smoothScrollTo(window.scrollY + section.getBoundingClientRect().top - offset, { immediate });
  }, []);

  const goHome = useCallback(() => {
    window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
    setActivePage('home');
  }, []);

  // Nav links work from the detail pages too: go home first, then scroll.
  const navigateToSection = useCallback((sectionId) => {
    if (activePage === 'home') {
      scrollToSection(sectionId);
      return;
    }
    goHome();
    setPendingSection(sectionId);
  }, [activePage, goHome, scrollToSection]);

  const navigateToTop = useCallback(() => {
    if (activePage !== 'home') {
      goHome();
      smoothScrollTo(0, { immediate: true });
      return;
    }
    smoothScrollTo(0);
  }, [activePage, goHome]);

  const openDetailPage = useCallback((page) => {
    const hash = detailPageHashes[page];
    if (!hash) return;
    window.history.pushState(null, '', hash);
    setActivePage(page);
    smoothScrollTo(0, { immediate: true });
  }, []);

  const returnHome = useCallback(() => {
    goHome();
    smoothScrollTo(0, { immediate: true });
  }, [goHome]);

  useEffect(() => enableSmoothWheel(), []);

  useEffect(() => {
    const syncActivePage = () => setActivePage(getActivePage());
    window.addEventListener('hashchange', syncActivePage);
    window.addEventListener('popstate', syncActivePage);
    return () => {
      window.removeEventListener('hashchange', syncActivePage);
      window.removeEventListener('popstate', syncActivePage);
    };
  }, []);

  useEffect(() => {
    if (!pendingSection || activePage !== 'home') return undefined;
    const animationFrame = window.requestAnimationFrame(() => {
      // Land directly on the target: a long smooth scroll on arrival reads as lag.
      scrollToSection(pendingSection, { immediate: true });
      setPendingSection(null);
    });
    return () => window.cancelAnimationFrame(animationFrame);
  }, [pendingSection, activePage, scrollToSection]);

  useEffect(() => {
    if (activePage !== 'home' || !('IntersectionObserver' in window)) return undefined;

    const sections = navSections.map((section) => document.getElementById(section.id)).filter(Boolean);
    const visibleSections = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleSections.set(entry.target.id, entry.boundingClientRect.top);
        else visibleSections.delete(entry.target.id);
      });
      const current = navSections.find((section) => visibleSections.has(section.id));
      setActiveSection(current?.id ?? null);
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [activePage]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The theme still applies for this visit if storage is unavailable.
    }
  }, [theme]);

  return (
    <div className="site-shell">
      <SiteHeader
        activeSection={activePage === 'home' ? activeSection : null}
        onNavigate={navigateToSection}
        onNavigateTop={navigateToTop}
        theme={theme}
        onToggleTheme={() => setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light')}
      />

      {activePage === 'home' ? (
        <main id="top">
          <Hero onScrollToSection={scrollToSection} />
          <About />
          <Services
            onOpenPage={(hash) => openDetailPage(Object.keys(detailPageHashes).find((page) => detailPageHashes[page] === hash))}
          />
          <Work featured={homeProjects} onOpenStories={() => openDetailPage('productStories')} />
          <Highlights timeline={earlyChapterTimeline} onOpenPage={() => openDetailPage('earlyChapters')} />
          <Skills />
          <Contact />
        </main>
      ) : (
        <main id="top" className={`detail-page detail-page--${activePage}`}>
          {activePage === 'productStories' && <ProductStoriesPage presentation={detailCopy.productStories} projects={projects} onBack={returnHome} />}
          {activePage === 'earlyChapters' && <EarlyChaptersPage items={getRoadmapItems()} presentation={detailCopy.earlyChapters} onBack={returnHome} onImageOpen={setLightboxImage} />}
          {activePage === 'designs' && <DesignsPage presentation={detailCopy.designs} onBack={returnHome} onImageOpen={setLightboxImage} />}
        </main>
      )}

      {SHOW_CHAT_ASSISTANT && (
        <PortfolioAssistant
          currentPage={activePage === 'home' ? '/' : detailPageHashes[activePage]}
          currentProject={activePage === 'productStories' ? 'ginsights' : null}
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen((currentState) => !currentState)}
          mascotSrc={chatMascotSrc}
          onNavigateProject={(project) => {
            if (project.href === '#product-stories') openDetailPage('productStories');
            if (project.href === '#projects') navigateToSection('projects');
          }}
        />
      )}

      {lightboxImage && <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />}

      <SiteFooter onBackToTop={navigateToTop} />
    </div>
  );
}

export function ExperienceCategory({ item }) {
  const galleryRef = useRef(null);

  function scrollGallery(direction) {
    const gallery = galleryRef.current;
    if (!gallery) return;

    gallery.scrollBy({
      left: direction * Math.min(gallery.clientWidth * 0.84, 620),
      behavior: 'smooth',
    });
  }

  return (
    <article className="experience-category glass-panel">
      <div className="experience-category-heading">
        <div>
          <p className="panel-label">{item.type}</p>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>
        <div className="experience-gallery-controls" aria-label={`${item.title} gallery controls`}>
          <button className="gallery-control" type="button" onClick={() => scrollGallery(-1)} aria-label={`Show previous ${item.title} picture`}>
            <span aria-hidden="true">←</span>
          </button>
          <button className="gallery-control" type="button" onClick={() => scrollGallery(1)} aria-label={`Show next ${item.title} picture`}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <div className="experience-gallery" role="region" aria-label={`${item.title} picture gallery`}>
        <div className="experience-gallery-track" ref={galleryRef} tabIndex="0">
          {item.images.map((image, index) => (
            <figure key={image.src} className="experience-gallery-slide">
              <img src={image.src} alt={image.alt} loading="lazy" />
              <figcaption>
                <span>{image.label}</span>
                <span>{String(index + 1).padStart(2, '0')} / {String(item.images.length).padStart(2, '0')}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="experience-gallery-hint">Swipe to explore <span aria-hidden="true">→</span></p>
      </div>
    </article>
  );
}

function ProductStoriesPage({ onBack, presentation, projects }) {
  const [isStoryOpen, setIsStoryOpen] = useState(false);
  const emailHref = contactLinks.find((link) => link.href.startsWith('mailto:'))?.href;

  return (
    <div className="detail-page-content product-stories-page">
      <DetailPageHeader
        eyebrow={presentation.eyebrow}
        title={presentation.title}
        description={presentation.description}
        onBack={onBack}
      />
      <ProductStoriesShowcase
        featuredProject={storyFeature}
        screens={ginsightsScreens}
        projects={projects}
        onOpenFeatured={() => setIsStoryOpen(true)}
        emailHref={emailHref}
      />
      {isStoryOpen && <GInsightsStoryDialog onClose={() => setIsStoryOpen(false)} />}
    </div>
  );
}

function GInsightsStoryDialog({ onClose }) {
  const [activeScreen, setActiveScreen] = useState(0);
  const screen = ginsightsScreens[activeScreen];

  return (
    <ModalDialog className="ginsights-story-backdrop" aria-labelledby="ginsights-story-title" onClose={onClose}>
      <div className="ginsights-story-dialog">
        <div className="ginsights-story-dialog-header">
          <div>
            <p className="eyebrow">GInsights · interactive project story</p>
            <h2 id="ginsights-story-title">Explore the product screens and test the prototype.</h2>
          </div>
          <button className="ginsights-story-close" type="button" onClick={onClose} aria-label="Close GInsights project story">×</button>
        </div>
        <div className="ginsights-story-content">
          <section className="ginsights-gallery glass-panel" aria-labelledby="ginsights-gallery-title">
            <div className="ginsights-panel-heading">
              <p className="panel-label">Product screens</p>
              <h3 id="ginsights-gallery-title">GInsights walkthrough</h3>
            </div>
            <figure className="ginsights-screen-stage">
              <img src={screen.src} alt={screen.alt} />
              <figcaption>
                <span>Screen {activeScreen + 1} of {ginsightsScreens.length}</span>
                <span>{screen.alt}</span>
              </figcaption>
            </figure>
            <div className="ginsights-walkthrough-controls" aria-label="GInsights walkthrough controls">
              <button
                className="ginsights-walkthrough-button"
                type="button"
                onClick={() => setActiveScreen((current) => (current - 1 + ginsightsScreens.length) % ginsightsScreens.length)}
              >
                Previous
              </button>
              <button
                className="ginsights-walkthrough-button ginsights-walkthrough-next"
                type="button"
                onClick={() => setActiveScreen((current) => (current + 1) % ginsightsScreens.length)}
              >
                Next
              </button>
            </div>
          </section>
          <section className="ginsights-prototype glass-panel" aria-labelledby="ginsights-prototype-title">
            <div className="ginsights-panel-heading">
              <p className="panel-label">Interactive prototype</p>
              <h3 id="ginsights-prototype-title">Try the GLoan risk advisor</h3>
            </div>
            <div className="ginsights-prototype-preview">
              <iframe
                className="ginsights-prototype-frame"
                src="/projects/ginsight/ginsights-prototype.html"
                title="Interactive GInsights prototype"
                sandbox="allow-scripts"
              />
            </div>
          </section>
        </div>
      </div>
    </ModalDialog>
  );
}

function EarlyChaptersPage({ onBack, items, presentation, onImageOpen }) {
  return (
    <div className="detail-page-content">
      <DetailPageHeader
        eyebrow={presentation.eyebrow}
        title={presentation.title}
        description={presentation.description}
        onBack={onBack}
      />
      <section className="early-chapters-roadmap" aria-label="Early chapters roadmap">
        <svg className="roadmap-curve" viewBox="0 0 120 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M60 0C8 92 112 158 60 250S8 408 60 500s52 158 0 250S8 908 60 1000" />
        </svg>
        {items.map((item, index) => (
          <article className="roadmap-stop" key={item.id}>
            <div className="roadmap-stop-marker" aria-hidden="true"><span>{String(item.order).padStart(2, '0')}</span></div>
            <div className="roadmap-stop-content">
              {item.image && (
                <div className="roadmap-stop-media">
                  <button
                    className="roadmap-image-button"
                    type="button"
                    onClick={() => onImageOpen({ src: item.image, alt: item.alt || item.title || 'Expanded roadmap image' })}
                    aria-label={`Expand ${item.title || 'roadmap'} image`}
                  >
                    <img src={item.image} alt={item.alt || ''} loading={index === 0 ? 'eager' : 'lazy'} />
                  </button>
                </div>
              )}
              <div className="roadmap-stop-copy glass-panel">
                <p className="eyebrow">{item.eyebrow}</p>
                <h2>{item.title}</h2>
                {item.date && <p className="roadmap-stop-date"><time>{item.date}</time></p>}
                <p>{item.description}</p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function ImageLightbox({ image, onClose }) {
  return (
    <ModalDialog className="image-lightbox" aria-label={image.alt || 'Expanded image'} onClose={onClose}>
      <div className="image-lightbox-dialog">
        <button className="image-lightbox-close" type="button" onClick={onClose} aria-label="Close expanded image">×</button>
        <img src={image.src} alt={image.alt || ''} />
      </div>
    </ModalDialog>
  );
}

export default App;
