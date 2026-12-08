import React, { memo, useState } from 'react';

const COLLECTIONS = [
  {
    id: 'men',
    code: '00. // MENS WEAR',
    label: 'MEN',
    src: '/assets/banner/virat-banner.png',
    alt: 'ONE8 Men Collection',
  },
  {
    id: 'women',
    code: '00. // WOMENS WEAR',
    label: 'WOMEN',
    src: '/assets/banner/smriti-banner.png',
    alt: 'ONE8 Women Collection',
  },
];

/**
 * CollectionSection Component for ONE8.
 * Renders "THE ONE8 COLLECTION" heading and two interactive editorial category banners (MEN, WOMEN)
 * with synchronized image and vertical ONE8 line hover animations.
 */
function CollectionSection() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  return (
    <section className="collection-section" aria-labelledby="collection-heading">
      <div className="collection-inner">
        <h2 id="collection-heading" className="collection-heading">
          THE ONE8 COLLECTION
        </h2>

        <div className="collection-grid">
          {COLLECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`collection-banner collection-banner--${item.id}${selectedCategory === item.id ? ' is-selected' : ''}`}
              aria-label={`Explore ONE8 ${item.label} Collection`}
              onClick={(e) => {
                e.preventDefault();
                setSelectedCategory(item.id);
              }}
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
                  <span className="collection-banner-label">{item.label}</span>
                </div>

                <div className="collection-banner-rail" aria-hidden="true">
                  <span className="collection-rail-text">ENGINEERED FOR COMFORT</span>
                  <div className="collection-rail-track">
                    <span className="collection-rail-mark">
                      <span className="collection-rail-ring-lg" />
                      <span className="collection-rail-ring-sm" />
                    </span>
                    <span className="collection-rail-line" />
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
