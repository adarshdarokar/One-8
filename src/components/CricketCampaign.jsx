import React, { memo, useCallback, useRef } from 'react';
import { useScrollReveal } from '../utils/scrollReveal.js';

/**
 * CricketCampaign Component for ONE8.
 * Full-width, edge-to-edge "AN ODE TO CRICKET" campaign banner featuring Virat Kohli
 * and Smriti Mandhana, with a glassmorphic EXPLORE COLLECTION CTA that smoothly
 * scrolls to the existing Cricket Collection section.
 */
function CricketCampaign() {
  const sectionRef = useRef(null);

  useScrollReveal(
    sectionRef,
    ['.campaign-title', '.campaign-explore-btn'],
    { y: 20, duration: 0.75, stagger: 0.1, start: 'top 86%' }
  );

  const handleExploreClick = useCallback(() => {
    const target =
      document.getElementById('cricket-heading')?.closest('.cricket-section') ||
      document.getElementById('cricket-heading');

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      className="campaign-section"
      aria-labelledby="campaign-heading"
    >
      <div className="campaign-media-wrap">
        <img
          src="/assets/banner/vk-sm.png"
          alt="ONE8 An Ode to Cricket Campaign featuring Virat Kohli and Smriti Mandhana"
          className="campaign-banner-img"
          loading="lazy"
          decoding="async"
          draggable={false}
        />

        <div className="campaign-scrim" aria-hidden="true" />

        <div className="campaign-overlay">
          <h2 id="campaign-heading" className="campaign-title">
            AN ODE TO CRICKET
          </h2>

          <button
            type="button"
            className="campaign-explore-btn"
            onClick={handleExploreClick}
          >
            <span>EXPLORE COLLECTION</span>
            <svg
              className="campaign-explore-arrow"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(CricketCampaign);
