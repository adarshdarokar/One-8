import React, { memo, useCallback, useRef, useState } from 'react';
import { useScrollReveal } from '../utils/scrollReveal.js';

const COLLECTIONS = [
  {
    id: 'men',
    code: '00. // MENS WEAR',
    label: 'MEN',
    href: '#men',
    src: '/assets/banner/virat-banner.png',
    alt: 'ONE8 Men Collection',
  },
  {
    id: 'women',
    code: '00. // WOMENS WEAR',
    label: 'WOMEN',
    href: '#women',
    src: '/assets/banner/smriti-banner.png',
    alt: 'ONE8 Women Collection',
  },
];

/**
 * CollectionSection Component for ONE8.
 * Renders "THE ONE8 COLLECTION" heading and two interactive editorial category banners (MEN, WOMEN)
 * with GPU-composited hover animations and independent SHOP NOW actions.
 */
function CollectionSection() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [shopTriggered, setShopTriggered] = useState(null);
  const sectionRef = useRef(null);

  useScrollReveal(
    sectionRef,
    ['.collection-heading', '.collection-banner-code', '.collection-banner-stage'],
    { y: 24, duration: 0.75, stagger: 0.08, start: 'top 86%' }
  );

  const handleBannerClick = useCallback((e, id) => {
    e.preventDefault();
    setSelectedCategory(id);
  }, []);

  const handleShopClick = useCallback((e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setShopTriggered(id);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="collection-section"
      aria-labelledby="collection-heading"
    >
      <div className="collection-inner">
        <h2 id="collection-heading" className="collection-heading">
          THE ONE8 COLLECTION
        </h2>

        <div className="collection-grid">
          {COLLECTIONS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`collection-banner collection-banner--${item.id}${selectedCategory === item.id ? ' is-selected' : ''}`}
              aria-label={`Explore ONE8 ${item.label} Collection`}
              onClick={(e) => handleBannerClick(e, item.id)}
            >
              <span className="collection-banner-code">{item.code}</span>

              <div className="collection-banner-stage">
                <div className="collection-banner-frame">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="collection-banner-img"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <div className="collection-banner-overlay" aria-hidden="true" />
                  <div className="collection-banner-footer">
                    <span className="collection-banner-label">{item.label}</span>
                    <button
                      type="button"
                      className={`collection-shop-btn${shopTriggered === item.id ? ' is-clicked' : ''}`}
                      aria-label={`Shop Now ${item.label} Collection`}
                      onClick={(e) => handleShopClick(e, item.id)}
                    >
                      SHOP NOW
                    </button>
                  </div>
                </div>

                <div className="collection-banner-rail" aria-hidden="true">
                  <span className="collection-rail-text">ENGINEERED FOR COMFORT</span>
                  <div className="collection-rail-track">
                    <img
                      src="/assets/logo/slider.png"
                      alt=""
                      className="collection-rail-slider-img"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(CollectionSection);
