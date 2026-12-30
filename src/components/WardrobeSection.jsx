import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { gsap } from 'gsap';
import { useScrollReveal } from '../utils/scrollReveal.js';

/**
 * Models data for the central wardrobe showcase.
 * All models have transparent backgrounds and natural proportions.
 */
const MODELS = [
  {
    id: 'nave',
    name: 'Navy Classic',
    src: '/assets/models/nave-vk.png',
    alt: 'Virat Kohli in Navy Jacket and Trousers'
  },
  {
    id: 'urban',
    name: 'Urban Active',
    src: '/assets/models/urban-vk.png',
    alt: 'Virat Kohli in Urban Active Black Tee and Cargos'
  },
  {
    id: 'victory',
    name: 'Victory Knit',
    src: '/assets/models/victory-vk.png',
    alt: 'Virat Kohli in Victory Knit Tracksuit'
  },
  {
    id: 'casual',
    name: 'Casual Classic',
    src: '/assets/models/v-casual.png',
    alt: 'Virat Kohli in Casual Outfit'
  },
  {
    id: 'virat',
    name: 'White Classic',
    src: '/assets/models/w-virat.png',
    alt: 'Virat Kohli in White Classic Outfit'
  }
];

/**
 * WardrobeSection Component for ONE8.
 * Renders the sections immediately following the Hero in normal document flow:
 * Hero → balanced white gap → VK Banner strip → balanced white gap → ONE8 Wardrobe
 *
 * Inside ONE8 Wardrobe:
 * - One8-wordrobe.png is the fixed background layer showing both wardrobes.
 * - Three full-body models rotate seamlessly in the central empty space.
 * - Supports minimal navigation buttons, mouse wheel, trackpad, touch swipe, and arrow keys.
 */
function WardrobeSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const isAnimating = useRef(false);
  const modelRefs = useRef([]);
  const sectionRef = useRef(null);
  const flowRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const lastHapticRef = useRef(0);
  const wheelLock = useRef(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // Subtle 12ms native haptic feedback (guarded & throttled against rapid taps)
  const triggerHaptic = useCallback(() => {
    const now = performance.now();
    if (now - lastHapticRef.current < 180) return;
    lastHapticRef.current = now;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(12);
      }
    } catch {}
  }, []);

  // Physical GSAP scale(0.94) press & spring-like release on navigation buttons
  const pulseNavBtn = useCallback((direction) => {
    const btn = direction === 'prev' ? prevBtnRef.current : nextBtnRef.current;
    if (!btn) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.killTweensOf(btn);
    gsap.timeline()
      .to(btn, {
        yPercent: -50,
        scale: 0.94,
        duration: 0.08,
        ease: 'power2.out',
        force3D: true,
      })
      .to(btn, {
        yPercent: -50,
        scale: 1,
        duration: 0.34,
        ease: 'back.out(2.2)',
        force3D: true,
        clearProps: 'transform',
      });
  }, []);

  useScrollReveal(flowRef, ['.vk-banner-image', '.wardrobe-slider-wrap'], {
    y: 18,
    duration: 0.7,
    stagger: 0.1,
    start: 'top 90%',
  });

  // Initialize GSAP centering & strict visibility on all model elements with context cleanup
  useEffect(() => {
    const ctx = gsap.context(() => {
      modelRefs.current.forEach((el, idx) => {
        if (el) {
          gsap.set(el, {
            xPercent: -50,
            x: 0,
            scale: 1,
            opacity: idx === currentIndexRef.current ? 1 : 0,
            visibility: idx === currentIndexRef.current ? 'visible' : 'hidden',
            force3D: true,
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  /**
   * Seamless infinite horizontal navigation in both directions using GSAP.
   * Uses currentIndexRef to stay StrictMode-safe and prevent double-tweens/ghosting.
   * @param {'next' | 'prev'} direction
   */
  const navigate = useCallback((direction) => {
    if (isAnimating.current) return;

    const prevIndex = currentIndexRef.current;
    const nextIndex = direction === 'next'
      ? (prevIndex + 1) % MODELS.length
      : (prevIndex - 1 + MODELS.length) % MODELS.length;

    const currentEl = modelRefs.current[prevIndex];
    const nextEl = modelRefs.current[nextIndex];

    if (!currentEl || !nextEl) {
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      return;
    }

    isAnimating.current = true;
    currentIndexRef.current = nextIndex;
    setCurrentIndex(nextIndex);

    const outgoingX = direction === 'next' ? -48 : 48;
    const incomingX = direction === 'next' ? 48 : -48;

    // Kill any in-flight tweens on all model layers to prevent ghosting
    gsap.killTweensOf(modelRefs.current.filter(Boolean));

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animDuration = prefersReducedMotion ? 0 : 0.5;

    if (prefersReducedMotion) {
      gsap.set(currentEl, { visibility: 'hidden', opacity: 0, xPercent: -50, x: 0, scale: 1 });
      gsap.set(nextEl, { visibility: 'visible', opacity: 1, xPercent: -50, x: 0, scale: 1 });
      isAnimating.current = false;
      return;
    }

    // Set up incoming element before animation, preserving exact horizontal center
    gsap.set(nextEl, {
      xPercent: -50,
      x: incomingX,
      opacity: 0,
      visibility: 'visible',
      scale: 0.985,
      force3D: true,
    });

    // Animate current element exiting horizontally
    gsap.to(currentEl, {
      xPercent: -50,
      x: outgoingX,
      opacity: 0,
      scale: 0.985,
      duration: animDuration * 0.85,
      ease: 'power2.inOut',
      force3D: true,
      overwrite: 'auto',
      onComplete: () => {
        gsap.set(currentEl, { visibility: 'hidden', xPercent: -50, x: 0, scale: 1 });
      },
    });

    // Animate next element entering horizontally to exact center
    gsap.to(nextEl, {
      xPercent: -50,
      x: 0,
      opacity: 1,
      scale: 1,
      duration: animDuration,
      ease: 'power3.out',
      force3D: true,
      overwrite: 'auto',
      onComplete: () => {
        isAnimating.current = false;
      },
    });
  }, []);

  // Keyboard navigation (ArrowLeft / ArrowRight) when wardrobe section is in viewport
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        if (!isAnimating.current) {
          triggerHaptic();
          pulseNavBtn('next');
        }
        navigate('next');
      } else if (e.key === 'ArrowLeft') {
        if (!isAnimating.current) {
          triggerHaptic();
          pulseNavBtn('prev');
        }
        navigate('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, triggerHaptic, pulseNavBtn]);

  const handleNavButtonClick = useCallback(
    (direction) => {
      if (isAnimating.current) return;
      triggerHaptic();
      pulseNavBtn(direction);
      navigate(direction);
    },
    [navigate, triggerHaptic, pulseNavBtn]
  );

  // Mouse wheel & trackpad swipe navigation
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleWheel = (e) => {
      if (wheelLock.current || isAnimating.current) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      if (absX > 22 && absX > absY) {
        const dir = e.deltaX > 0 ? 'next' : 'prev';
        navigate(dir);
        wheelLock.current = setTimeout(() => {
          wheelLock.current = null;
        }, 450);
      }
    };

    section.addEventListener('wheel', handleWheel, { passive: true });
    return () => {
      section.removeEventListener('wheel', handleWheel);
      if (wheelLock.current) clearTimeout(wheelLock.current);
    };
  }, [navigate]);

  // Touch swipe support for mobile and tablets
  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (isAnimating.current) return;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const diffX = touchEndX - touchStartX.current;
      const diffY = touchEndY - touchStartY.current;

      // Detect intentional horizontal swipe without interfering with vertical scroll
      if (Math.abs(diffX) > 36 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
        navigate(diffX < 0 ? 'next' : 'prev');
      }
    },
    [navigate]
  );

  return (
    <div className="wardrobe-flow-wrapper" ref={flowRef}>
      {/* Balanced pure white gap below Hero */}
      <div className="section-white-gap" aria-hidden="true" />

      {/* VK Banner Section - Slim full-width horizontal strip (around 180-220px desktop height) */}
      <section className="vk-banner-section" aria-label="ONE8 with Virat Kohli">
        <img
          src="/assets/wordrobe/w-withvk.png"
          alt="ONE8 with Virat Kohli"
          className="vk-banner-image"
          loading="lazy"
          decoding="async"
        />
      </section>

      {/* Balanced pure white gap between VK Banner and ONE8 Wardrobe */}
      <div className="section-white-gap" aria-hidden="true" />

      {/* ONE8 Wardrobe Section - Fixed wardrobe base with central interactive model stage */}
      <section 
        className="wardrobe-section" 
        aria-label="ONE8 Wardrobe"
        ref={sectionRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Fixed Background Wardrobe PNG Layer */}
        <img
          src="/assets/wordrobe/One8-wordrobe.png"
          alt="ONE8 Wardrobe"
          className="wardrobe-bg"
          loading="lazy"
          decoding="async"
        />

        {/* Minimal Left Navigation Button */}
        <button
          ref={prevBtnRef}
          type="button"
          className="wardrobe-nav-btn prev"
          onClick={() => handleNavButtonClick('prev')}
          aria-label="Previous Outfit"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>

        {/* Central Model Stage */}
        <div className="wardrobe-model-viewport" aria-live="polite">
          {MODELS.map((model, idx) => (
            <div
              key={model.id}
              ref={(el) => (modelRefs.current[idx] = el)}
              className={`wardrobe-model-item ${idx === currentIndex ? 'active' : ''}`}
              aria-hidden={idx !== currentIndex}
            >
              <div className="wardrobe-contact-shadow" aria-hidden="true" />
              <img
                src={model.src}
                alt={model.alt}
                className="wardrobe-model-img"
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Minimal Right Navigation Button */}
        <button
          ref={nextBtnRef}
          type="button"
          className="wardrobe-nav-btn next"
          onClick={() => handleNavButtonClick('next')}
          aria-label="Next Outfit"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </section>

      {/* Bottom-left Wardrobe Slider Graphic */}
      <div className="wardrobe-slider-container">
        <img
          src="/assets/logo/slider.png"
          alt="ONE8 Wardrobe Slider"
          className="wardrobe-slider-img"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </div>
  );
}

export default memo(WardrobeSection);
