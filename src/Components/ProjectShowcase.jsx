import React, { useEffect, useRef, useState } from 'react';
import '../Styles/ProjectShowcase.css';
import { isShowcaseProject, projectMonogram } from '../data/projectFilters';

const AUTO_ADVANCE_MS = 7000;
const SWIPE_THRESHOLD_PX = 40;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function ProjectLinks({ project, onOpenCaseStudy }) {
  if (!project.github && !project.liveDemo && !project.caseStudy && !onOpenCaseStudy) return null;

  return (
    <div className="project-showcase-links">
      {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
      {project.liveDemo && <a href={project.liveDemo} target="_blank" rel="noreferrer">Live demo ↗</a>}
      {onOpenCaseStudy ? (
        <button type="button" onClick={onOpenCaseStudy}>View case study <span aria-hidden="true">→</span></button>
      ) : project.caseStudy ? (
        <a href={project.caseStudy} target="_blank" rel="noreferrer">Case study ↗</a>
      ) : null}
    </div>
  );
}

function ProjectMeta({ project }) {
  if (!project.role && !project.contribution && !project.result) return null;

  return (
    <dl className="project-showcase-meta">
      {(project.role || project.contribution) && (
        <div>
          <dt>Contribution</dt>
          <dd>{project.role || project.contribution}</dd>
        </div>
      )}
      {project.result && (
        <div>
          <dt>Result</dt>
          <dd>{project.result}</dd>
        </div>
      )}
    </dl>
  );
}

function FeaturedSlide({ project, isActive, position, total, onOpenFeatured }) {
  const summary = project.problem || project.summary || project.description;
  const solution = project.solution || project.details;

  return (
    <article
      className={`project-showcase-feature glass-panel magnetic-bento-card${isActive ? ' is-active' : ''}`}
      aria-roledescription="slide"
      aria-label={`${position} of ${total}: ${project.title}`}
      aria-hidden={!isActive}
      inert={!isActive}
    >
      <div className="project-showcase-feature-media">
        {project.image ? (
          <img src={project.image} alt={project.imageAlt || `${project.title} preview`} loading="lazy" />
        ) : (
          <div className="project-showcase-placeholder" aria-label="Project visual coming soon"><span>✦</span></div>
        )}
        <span className="project-showcase-feature-label">Featured project</span>
      </div>
      <div className="project-showcase-feature-copy">
        <h3>{project.title}</h3>
        {summary && <p className="project-showcase-lead">{summary}</p>}
        {solution && solution !== summary && (
          <div className="project-showcase-detail">
            <h4>Solution</h4>
            <p>{solution}</p>
          </div>
        )}
        {project.stack?.length > 0 && (
          <ul className="tag-list" aria-label={`${project.title} technology stack`}>
            {project.stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
        <ProjectMeta project={project} />
        <ProjectLinks project={project} onOpenCaseStudy={project.opensStory ? onOpenFeatured : undefined} />
      </div>
    </article>
  );
}

function ProjectShowcase({ featuredProjects, projects, onOpenFeatured }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  // Reduced-motion visitors start paused; they can still press play or pick a slide.
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const total = featuredProjects.length;
  const canRotate = total > 1;
  const isRunning = canRotate && !isPaused && !isHovered && !hasFocus;
  const touchStartRef = useRef(null);

  function handleTouchStart(event) {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !canRotate) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    // Only a mostly horizontal drag counts, so vertical page scrolling is untouched.
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    setActiveIndex((current) => (current + (deltaX < 0 ? 1 : -1) + total) % total);
  }

  useEffect(() => {
    if (!isRunning) return undefined;
    const timer = window.setTimeout(() => setActiveIndex((current) => (current + 1) % total), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [isRunning, activeIndex, total]);

  const featuredTitles = new Set(featuredProjects.map((project) => project.title));
  const secondaryProjects = projects
    .filter(isShowcaseProject)
    .filter((project) => !featuredTitles.has(project.title));

  return (
    <div className="project-showcase">
      <section
        className="project-showcase-carousel"
        aria-roledescription="carousel"
        aria-label="Featured projects"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setHasFocus(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
        }}
      >
        <div
          className="project-showcase-slides"
          aria-live={isRunning ? 'off' : 'polite'}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => { touchStartRef.current = null; }}
        >
          {featuredProjects.map((project, index) => (
            <FeaturedSlide
              key={project.id || project.title}
              project={project}
              isActive={index === activeIndex}
              position={index + 1}
              total={total}
              onOpenFeatured={onOpenFeatured}
            />
          ))}
        </div>

        {canRotate && (
          <div className="project-showcase-controls">
            <div className="project-showcase-dots">
              {featuredProjects.map((project, index) => (
                <button
                  key={project.id || project.title}
                  type="button"
                  className={index === activeIndex ? 'is-active' : undefined}
                  aria-label={`Show ${project.title}`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                  onClick={() => setActiveIndex(index)}
                >
                  {index === activeIndex && (
                    <span
                      key={activeIndex}
                      className="project-showcase-dot-progress"
                      style={{ animationDuration: `${AUTO_ADVANCE_MS}ms`, animationPlayState: isRunning ? 'running' : 'paused' }}
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="project-showcase-toggle"
              aria-label={isPaused ? 'Play featured project rotation' : 'Pause featured project rotation'}
              onClick={() => setIsPaused((current) => !current)}
            >
              <span aria-hidden="true">{isPaused ? '▶' : '❚❚'}</span>
            </button>
          </div>
        )}
      </section>

      {secondaryProjects.length > 0 && (
        <section className="project-showcase-secondary" aria-labelledby="secondary-projects-title">
          <header className="project-showcase-secondary-heading">
            <p>Secondary projects</p>
            <h3 id="secondary-projects-title">More engineering work</h3>
          </header>
          <div className="project-showcase-secondary-grid mobile-swiper" tabIndex={0} aria-label="More engineering work, scroll sideways for more">
            {secondaryProjects.map((project) => (
              <article className="project-showcase-card glass-panel magnetic-bento-card" key={project.id || project.title}>
                <div className="project-showcase-card-media">
                  {project.image ? <img src={project.image} alt={`${project.title} preview`} loading="lazy" /> : <span aria-hidden="true">{projectMonogram(project)}</span>}
                </div>
                <div className="project-showcase-card-copy">
                  <h4>{project.title}</h4>
                  {project.summary && <p>{project.summary}</p>}
                  {project.stack?.length > 0 && <ul className="tag-list">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>}
                  <ProjectMeta project={project} />
                  <ProjectLinks project={project} />
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProjectShowcase;
