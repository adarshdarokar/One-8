import { memo, useCallback, useRef, useState } from 'react';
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

const REVEAL_SELECTORS = [
  '.collection-heading',
  '.collection-banner-code',
  '.collection-banner-stage',
];

const REVEAL_OPTIONS = {
  y: 24,
  duration: 0.75,
  stagger: 0.08,
  start: 'top 86%',
};

function CollectionSection() {
  const sectionRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [shopTriggered, setShopTriggered] = useState(null);

  useScrollReveal(
    sectionRef,
    REVEAL_SELECTORS,
    REVEAL_OPTIONS
  );

  const handleBannerClick = useCallback((id) => {
    setSelectedCategory((prev) => (prev === id ? null : id));
  }, []);

  const handleShopClick = useCallback((e, id) => {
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
        <h2
          id="collection-heading"
          className="collection-heading"
        >
          THE ONE8 COLLECTION
        </h2>

        <div className="collection-grid">
          {COLLECTIONS.map((item) => {
            const isSelected = selectedCategory === item.id;
            const isShopTriggered = shopTriggered === item.id;

            return (
              <article
                key={item.id}
                className={[
                  'collection-banner',
                  `collection-banner--${item.id}`,
                  isSelected && 'is-selected',
                ].filter(Boolean).join(' ')}
                onClick={() => handleBannerClick(item.id)}
              >
                <span className="collection-banner-code">
                  {item.code}
                </span>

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

                    <div
                      className="collection-banner-overlay"
                      aria-hidden="true"
                    />

                    <div className="collection-banner-footer">
                      <span className="collection-banner-label">
                        {item.label}
                      </span>

                      <button
                        type="button"
                        className={`collection-shop-btn${
                          isShopTriggered ? ' is-clicked' : ''
                        }`}
                        aria-label={`Shop ONE8 ${item.label} Collection`}
                        onClick={(e) => handleShopClick(e, item.id)}
                      >
                        SHOP NOW
                      </button>
                    </div>
                  </div>

                  <div
                    className="collection-banner-rail"
                    aria-hidden="true"
                  >
                    <span className="collection-rail-text">
                      ENGINEERED FOR COMFORT
                    </span>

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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(CollectionSection);