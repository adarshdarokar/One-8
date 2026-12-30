import React, { memo, useCallback, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useScrollReveal } from '../utils/scrollReveal.js';
import { triggerHaptic } from '../utils/haptic.js';

const CATEGORIES = [
  {
    id: 'footwear',
    title: 'Footwear',
    src: '/assets/elevate-day/footer.png',
    alt: 'ONE8 Footwear Collection',
    objectFit: 'cover',
    objectPosition: 'center 82%',
  },
  {
    id: 'clothing',
    title: 'Clothing',
    src: '/assets/elevate-day/clothing.png',
    alt: 'ONE8 Clothing Collection',
    objectFit: 'contain',
    objectPosition: 'center top',
  },
  {
    id: 'caps',
    title: 'Caps',
    src: '/assets/elevate-day/caps.png',
    alt: 'ONE8 Caps Collection',
    objectFit: 'cover',
    objectPosition: 'center 6%',
  },
  {
    id: 'active-lifestyle',
    title: 'Active Lifestyle',
    src: '/assets/elevate-day/active-lifestyle.png',
    alt: 'ONE8 Active Lifestyle Collection',
    objectFit: 'cover',
    objectPosition: 'center 14%',
  },
];

/**
 * ElevateEveryday Component for ONE8.
 * Renders the "SHOP BY CATEGORY — Elevate Your Everyday" bento showcase
 * with Footwear, Clothing, Caps, and Active Lifestyle cards.
 */
function ElevateEveryday() {
  const [selectedId, setSelectedId] = useState(null);
  const sectionRef = useRef(null);

  useScrollReveal(sectionRef, ['.elevate-header', '.elevate-card'], {
    y: 22,
    duration: 0.7,
    stagger: 0.08,
    start: 'top 86%',
  });

  const pulseTactile = useCallback((el, pressedScale = 0.94) => {
    if (!el) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  }, []);

  const handleCardClick = useCallback((e, id) => {
    e.preventDefault();
    if (e.target.closest('.elevate-shop-cta')) return;
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.98);
    setSelectedId(id);
  }, [pulseTactile]);

  const handleShopCtaClick = useCallback((e, id) => {
    e.preventDefault();
    e.stopPropagation();
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setSelectedId(id);
  }, [pulseTactile]);

  const renderCard = (item, extraClass = '') => (
    <a
      key={item.id}
      href={`#${item.id}`}
      className={`elevate-card ${extraClass}${selectedId === item.id ? ' is-selected' : ''}`}
      onClick={(e) => handleCardClick(e, item.id)}
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      <img
        src={item.src}
        alt={item.alt}
        className="elevate-card-img"
        style={{
          objectFit: item.objectFit,
          objectPosition: item.objectPosition,
        }}
        loading="eager"
        decoding="async"
        draggable={false}
      />
      <div className="elevate-card-overlay" aria-hidden="true" />
      <div className="elevate-card-content">
        <span className="elevate-card-line" aria-hidden="true" />
        <h3 className="elevate-card-title">{item.title}</h3>
        <span
          role="button"
          tabIndex={0}
          className="elevate-shop-cta"
          onClick={(e) => handleShopCtaClick(e, item.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleShopCtaClick(e, item.id);
            }
          }}
        >
          SHOP NOW <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );

  return (
    <section
      ref={sectionRef}
      className="elevate-section"
      aria-labelledby="elevate-heading"
    >
      <div className="elevate-inner">
        <div className="elevate-header">
          <div className="elevate-header-left">
            <div className="elevate-eyebrow-row">
              <span className="elevate-eyebrow">SHOP BY CATEGORY</span>
              <span className="elevate-eyebrow-line" aria-hidden="true" />
            </div>
            <h2 id="elevate-heading" className="elevate-heading">
              Elevate Your Everyday
            </h2>
          </div>

          <div className="elevate-nav-controls">
            <button
              type="button"
              className="elevate-arrow-btn"
              aria-label="Previous category"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              className="elevate-arrow-btn"
              aria-label="Next category"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="elevate-bento-grid">
          {renderCard(CATEGORIES[0], 'elevate-card--footwear')}
          <div className="elevate-right-col">
            {renderCard(CATEGORIES[1], 'elevate-card--clothing')}
            <div className="elevate-bottom-row">
              {renderCard(CATEGORIES[2], 'elevate-card--caps')}
              {renderCard(CATEGORIES[3], 'elevate-card--active')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ElevateEveryday);
