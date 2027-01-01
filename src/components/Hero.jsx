import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { gsap } from 'gsap';
import HeroBackground from './HeroBackground.jsx';

/**
 * Hero Component for ONE8.
 * Renders the top-level full-screen section with a media carousel (HeroBackground),
 * Sonic Leap slide CTA overlay (Notify Me & Explore), and interactive pagination dots.
 *
 * @param {Object} props
 * @param {boolean} props.isLoaded - Flag specifying if the loader has finished fadeout animations
 */
function Hero({ isLoaded, isPaused = false }) {
  // Current active slide index (0: Sonic Leap Image, 1: Video, 2: Image 2)
  const [currentSlide, setCurrentSlide] = useState(0);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyError, setNotifyError] = useState('');
  const [notifyNotice, setNotifyNotice] = useState('');
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const ctaRef = useRef(null);
  const emailInputRef = useRef(null);
  const hasTransitionedRef = useRef(false);
  const isSonicActive = currentSlide === 0;

  const handleTouchStart = useCallback((e) => {
    if (notifyOpen) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, [notifyOpen]);

  const handleTouchEnd = useCallback((e) => {
    if (notifyOpen) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
      setCurrentSlide((prev) =>
        diffX < 0 ? (prev + 1) % 3 : (prev - 1 + 3) % 3
      );
    }
  }, [notifyOpen]);

  // Autoplay: keep every slide fully visible for 4 seconds, excluding the 700ms transition duration
  useEffect(() => {
    if (!isLoaded || notifyOpen || isPaused) return;

    const HOLD_DURATION_MS = 4000;
    const TRANSITION_DURATION_MS = 700;
    const delay = hasTransitionedRef.current
      ? TRANSITION_DURATION_MS + HOLD_DURATION_MS
      : HOLD_DURATION_MS;

    const timer = setTimeout(() => {
      hasTransitionedRef.current = true;
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, delay);

    return () => clearTimeout(timer);
  }, [currentSlide, isLoaded, notifyOpen, isPaused]);

  // Synchronize GSAP entrance/exit animation of Sonic Leap CTA buttons
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(el);

    if (isSonicActive && isLoaded) {
      if (prefersReducedMotion) {
        gsap.set(el, { opacity: 1, y: 0, visibility: 'visible', pointerEvents: 'auto' });
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14, visibility: 'visible', pointerEvents: 'auto' },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'pointerEvents',
          }
        );
      }
    } else {
      gsap.to(el, {
        opacity: 0,
        y: prefersReducedMotion ? 0 : 10,
        duration: prefersReducedMotion ? 0 : 0.35,
        ease: 'power2.inOut',
        force3D: true,
        onComplete: () => {
          gsap.set(el, { visibility: 'hidden' });
        },
      });
    }
    return () => {
      gsap.killTweensOf(el);
    };
  }, [isSonicActive, isLoaded]);

  // Focus email input when Notify Me dialog opens; close on Escape
  useEffect(() => {
    if (!notifyOpen) return;
    const focusTimer = setTimeout(() => emailInputRef.current?.focus(), 60);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNotifyOpen(false);
        setNotifyError('');
        setNotifyNotice('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [notifyOpen]);

  const handleOpenNotify = useCallback(() => {
    setNotifyOpen(true);
    setNotifyError('');
    setNotifyNotice('');
  }, []);

  const handleCloseNotify = useCallback(() => {
    setNotifyOpen(false);
    setNotifyError('');
    setNotifyNotice('');
  }, []);

  const handleNotifySubmit = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = notifyEmail.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
      if (!valid) {
        setNotifyError('Please enter a valid email address.');
        setNotifyNotice('');
        return;
      }
      setNotifyError('');
      setNotifyNotice(
        'Email format is valid, but live drop alert signup is not connected to a backend yet — no registration was saved.'
      );
    },
    [notifyEmail]
  );

  const handleExploreClick = useCallback(() => {
    const target = document.querySelector('.cricket-section') || document.getElementById('cricket-heading');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <section
      className="hero-section w-full relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background slide images and video */}
      <HeroBackground isLoaded={isLoaded} currentSlide={currentSlide} isPaused={isPaused} />

      {/* Sonic Leap Slide Exclusive CTA Overlay */}
      <div
        ref={ctaRef}
        className={`sonic-cta-group${isSonicActive ? ' is-active' : ''}`}
        aria-hidden={!isSonicActive}
      >
        <button
          type="button"
          className="sonic-btn sonic-btn--notify"
          onClick={handleOpenNotify}
          tabIndex={isSonicActive ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={notifyOpen}
        >
          <svg
            className="sonic-btn-bell"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span>Notify Me</span>
        </button>

        <button
          type="button"
          className="sonic-btn sonic-btn--explore"
          onClick={handleExploreClick}
          tabIndex={isSonicActive ? 0 : -1}
        >
          <span>Explore</span>
          <svg
            className="sonic-btn-arrow"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>

      {/* Accessible Notify Me Signup Dialog */}
      {notifyOpen && (
        <div
          className="sonic-notify-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sonic-notify-title"
          onClick={handleCloseNotify}
        >
          <div className="sonic-notify-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="sonic-notify-close"
              onClick={handleCloseNotify}
              aria-label="Close notification signup"
            >
              ×
            </button>
            <h3 id="sonic-notify-title" className="sonic-notify-title">
              Sonic Leap Drop Alerts
            </h3>
            <p className="sonic-notify-desc">
              Enter your email to prepare for the Sonic Leap release alert.
            </p>
            <form onSubmit={handleNotifySubmit} noValidate className="sonic-notify-form">
              <label htmlFor="sonic-notify-email" className="sr-only">
                Email address
              </label>
              <input
                ref={emailInputRef}
                id="sonic-notify-email"
                type="email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="Enter your email"
                className="sonic-notify-input"
                autoComplete="email"
              />
              <button type="submit" className="sonic-notify-submit">
                Submit
              </button>
            </form>
            {notifyError && (
              <p className="sonic-notify-error" role="alert">
                {notifyError}
              </p>
            )}
            {notifyNotice && (
              <p className="sonic-notify-notice" role="status">
                {notifyNotice}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Pagination Dot Indicators */}
      <div className="hero-pagination">
        {[0, 1, 2].map((index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 pointer-events-auto ${
              currentSlide === index 
                ? 'bg-neutral-900 scale-125 shadow-[0_0_8px_rgba(0,0,0,0.5)]' 
                : 'bg-neutral-300 hover:bg-neutral-100'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

export default memo(Hero);

