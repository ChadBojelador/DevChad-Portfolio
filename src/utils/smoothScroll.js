// Eased page scrolling. It moves the real scroll position, so sticky elements, the hero
// dock and IntersectionObservers keep working. Touch and keyboard scrolling stay native.

// Time constant of the wheel glide: higher is floatier, lower is snappier.
const WHEEL_GLIDE_MS = 110;
const LINE_HEIGHT_PX = 40;
const MIN_JUMP_MS = 450;
// Must stay below the hero dock lock timeout in App.jsx (1500ms).
const MAX_JUMP_MS = 1100;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let animationFrame = null;
let wheelTarget = null;

function clampScroll(top) {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(maxScroll, Math.max(0, top));
}

function jumpTo(top) {
  window.scrollTo({ top, behavior: 'auto' });
}

function cancelScroll() {
  if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
  animationFrame = null;
  wheelTarget = null;
}

function easeInOutCubic(progress) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - ((-2 * progress + 2) ** 3) / 2;
}

/** Scrolls the page to `top` and returns the position it will land on. */
export function smoothScrollTo(top, { immediate = false } = {}) {
  cancelScroll();
  const start = window.scrollY;
  const target = clampScroll(top);
  const distance = target - start;

  if (immediate || reducedMotion.matches || Math.abs(distance) < 2) {
    jumpTo(target);
    return target;
  }

  const duration = Math.min(MAX_JUMP_MS, MIN_JUMP_MS + Math.abs(distance) * 0.3);
  let startTime = null;

  const step = (time) => {
    startTime ??= time;
    const progress = Math.min(1, (time - startTime) / duration);
    jumpTo(start + distance * easeInOutCubic(progress));
    animationFrame = progress < 1 ? window.requestAnimationFrame(step) : null;
  };
  animationFrame = window.requestAnimationFrame(step);
  return target;
}

function startWheelGlide() {
  let position = window.scrollY;
  let lastScrollY = position;
  let lastTime = null;

  const step = (time) => {
    // Docking the hero changes the page height, and the browser may move the scroll
    // position to compensate. Carry that shift over instead of fighting it.
    const shift = window.scrollY - lastScrollY;
    position += shift;
    wheelTarget = clampScroll(wheelTarget + shift);

    const elapsed = lastTime === null ? 16 : time - lastTime;
    lastTime = time;
    position += (wheelTarget - position) * (1 - Math.exp(-elapsed / WHEEL_GLIDE_MS));

    if (Math.abs(wheelTarget - position) < 0.5) {
      jumpTo(wheelTarget);
      cancelScroll();
      return;
    }

    jumpTo(position);
    lastScrollY = window.scrollY;
    animationFrame = window.requestAnimationFrame(step);
  };
  animationFrame = window.requestAnimationFrame(step);
}

/** True when the wheel belongs to a scrollable element inside the page, such as the chat. */
function isOverNestedScroller(target, deltaY) {
  for (let element = target; element instanceof Element && element !== document.body; element = element.parentElement) {
    const maxScroll = element.scrollHeight - element.clientHeight;
    if (maxScroll <= 1) continue;

    const { overflowY, overscrollBehaviorY } = window.getComputedStyle(element);
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue;
    if (overscrollBehaviorY !== 'auto') return true;
    if (deltaY > 0 ? element.scrollTop < maxScroll - 1 : element.scrollTop > 1) return true;
  }
  return false;
}

function getWheelDistance(event) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * LINE_HEIGHT_PX;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

function handleWheel(event) {
  const isPageScroll = !event.defaultPrevented
    && !event.ctrlKey && !event.metaKey && !event.shiftKey
    && Math.abs(event.deltaY) > Math.abs(event.deltaX);
  if (!isPageScroll || reducedMotion.matches) return;
  if (document.documentElement.classList.contains('has-open-modal')) return;
  if (isOverNestedScroller(event.target, event.deltaY)) return;

  event.preventDefault();
  const isGliding = wheelTarget !== null;
  const nextTarget = clampScroll((isGliding ? wheelTarget : window.scrollY) + getWheelDistance(event));
  if (!isGliding) cancelScroll();
  wheelTarget = nextTarget;
  if (!isGliding) startWheelGlide();
}

/** Turns on the wheel glide for the page. Returns a cleanup function. */
export function enableSmoothWheel() {
  // Any other input takes over straight away.
  const takeoverEvents = ['keydown', 'pointerdown', 'touchstart'];

  window.addEventListener('wheel', handleWheel, { passive: false });
  takeoverEvents.forEach((type) => window.addEventListener(type, cancelScroll, { passive: true }));

  return () => {
    cancelScroll();
    window.removeEventListener('wheel', handleWheel);
    takeoverEvents.forEach((type) => window.removeEventListener(type, cancelScroll));
  };
}
