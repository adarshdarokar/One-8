import { gsap } from 'gsap';

let lastHapticTimestamp = 0;

// Selectors that already run bespoke local haptic + GSAP pulse (prevents duplicate animations)
const LOCAL_HAPTIC_SELECTOR = [
  '.wardrobe-nav-btn',
  '.collection-banner',
  '.collection-shop-btn',
  '.cricket-tab',
  '.cricket-arrow-btn',
  '.cricket-card',
  '.cricket-wishlist-btn',
  '.cricket-cart-btn',
  '.cricket-notify-btn',
  '.cricket-swatch',
  '.cricket-dot',
  '.elevate-card',
  '.elevate-shop-cta',
  '.campaign-explore-btn',
  '.search-chip',
  '.search-overlay-close',
  '.search-overlay-mic',
  '.search-overlay-clear',
  '.search-empty-btn',
  '.qv-close-btn',
  '.qv-gallery-arrow',
  '.qv-thumb-btn',
  '.qv-full-details-link',
  '.qv-swatch-btn',
  '.qv-size-guide-btn',
  '.qv-size-btn',
  '.qv-add-btn',
].join(',');

const CARD_LIKE_SELECTOR = '.mega-card, [data-haptic-scale="card"]';
const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="tab"], select, summary, .nav-search-box';

/**
 * Triggers a subtle native haptic vibration (default 12ms) on supported browsers/devices.
 * Guarded against unsupported APIs and throttled to prevent duplicate pulses during rapid taps.
 *
 * @param {number} [duration=12]
 * @param {number} [throttleMs=180]
 */
export function triggerHaptic(duration = 12, throttleMs = 180) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastHapticTimestamp < throttleMs) return;
  lastHapticTimestamp = now;

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(duration);
    }
  } catch {}
}

/**
 * Subtle physical GSAP press & spring-like release animation.
 * Respects prefers-reduced-motion and skips transform-centered elements cleanly.
 *
 * @param {HTMLElement | null} el
 * @param {number} [pressedScale=0.94]
 */
export function pulseTactile(el, pressedScale = 0.94) {
  if (!el) return;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  gsap.killTweensOf(el);
  gsap.timeline()
    .to(el, {
      scale: pressedScale,
      duration: 0.08,
      ease: 'power2.out',
      force3D: true,
    })
    .to(el, {
      scale: 1,
      duration: 0.34,
      ease: 'back.out(2.2)',
      force3D: true,
      clearProps: 'transform',
    });
}

/**
 * Initializes a single delegated global haptic & tactile feedback listener
 * covering Navbar, MegaMenu, Mobile Sidebar, Hero, Footer, and any dynamically
 * rendered interactive elements with zero re-renders and zero duplicate pulses.
 *
 * @returns {() => void} Cleanup function
 */
export function initGlobalHaptics() {
  if (typeof document === 'undefined') return () => {};

  const handleInteraction = (target) => {
    if (!target || !(target instanceof Element)) return;

    // Never fire while typing inside inputs/textareas/contenteditable
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) return;

    const el = target.closest(INTERACTIVE_SELECTOR);
    if (!el) return;

    // Skip disabled controls
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return;

    // Skip elements already wired with local haptic + spring pulse (avoid double animation)
    if (el.matches(LOCAL_HAPTIC_SELECTOR) || el.closest(LOCAL_HAPTIC_SELECTOR)) return;

    // Skip non-transformable/centered overlay containers like search input box focus
    triggerHaptic(12);
    if (el.classList.contains('nav-search-box')) return;

    const pressedScale = el.matches(CARD_LIKE_SELECTOR) ? 0.98 : 0.94;
    pulseTactile(el, pressedScale);
  };

  const onClick = (e) => handleInteraction(e.target);

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleInteraction(e.target);
    }
  };

  document.addEventListener('click', onClick, { passive: true });
  document.addEventListener('keydown', onKeyDown, { passive: true });

  return () => {
    document.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKeyDown);
  };
}
