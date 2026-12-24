import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { CRICKET_SLIDES, WOMEN_CRICKET_SLIDES } from '../data/cricketCollectionData.js';
import { useScrollReveal } from '../utils/scrollReveal.js';

/**
 * CricketCollection Component for ONE8.
 * Renders the Men's Cricket Collection (Slides: Shoes, Clothing) and Women's Clothing tab
 * immediately after THE ONE8 COLLECTION section.
 */
function CricketCollection() {
  const [activeTab, setActiveTab] = useState('men');
  const [slideByTab, setSlideByTab] = useState({ men: 0, women: 0 });
  const [wishlist, setWishlist] = useState({});
  const [cartAdded, setCartAdded] = useState({});
  const [notified, setNotified] = useState({});
  const sectionRef = useRef(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const pointerDragging = useRef(false);
  const wheelLock = useRef(null);

  useScrollReveal(
    sectionRef,
    ['.cricket-header', '.cricket-slide:first-child .cricket-card'],
    { y: 22, duration: 0.68, stagger: 0.06, start: 'top 86%' }
  );

  const slides = activeTab === 'men' ? CRICKET_SLIDES : WOMEN_CRICKET_SLIDES;
  const totalSlides = slides.length;
  const currentSlide = Math.min(slideByTab[activeTab] ?? 0, Math.max(0, totalSlides - 1));

  const setCurrentSlide = useCallback(
    (indexOrUpdater) => {
      setSlideByTab((prev) => {
        const cur = prev[activeTab] ?? 0;
        const nextVal =
          typeof indexOrUpdater === 'function' ? indexOrUpdater(cur) : indexOrUpdater;
        const clamped = Math.max(0, Math.min(totalSlides - 1, nextVal));
        if (clamped === cur) return prev;
        return { ...prev, [activeTab]: clamped };
      });
    },
    [activeTab, totalSlides]
  );

  const goToPrev = useCallback(() => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  }, [setCurrentSlide]);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev) => Math.min(totalSlides - 1, prev + 1));
  }, [setCurrentSlide, totalSlides]);

  const toggleWishlist = useCallback((id) => {
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleAddToCart = useCallback((id) => {
    setCartAdded((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleNotifyMe = useCallback((id) => {
    setNotified((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  // Only swipe between Slides (Shoes/Clothing) on desktop where cards aren't natively horizontally scrollable
  const isDesktopGrid = () => typeof window !== 'undefined' && window.innerWidth >= 1024;

  const handleTouchStart = useCallback((e) => {
    if (!isDesktopGrid()) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (!isDesktopGrid()) return;
      const diffX = e.changedTouches[0].clientX - touchStartX.current;
      const diffY = e.changedTouches[0].clientY - touchStartY.current;
      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
        if (diffX < 0) goToNext();
        else goToPrev();
      }
    },
    [goToNext, goToPrev]
  );

  const handlePointerDown = useCallback((e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !isDesktopGrid()) return;
    if (e.target.closest('button, a')) return;
    pointerDragging.current = true;
    touchStartX.current = e.clientX;
    touchStartY.current = e.clientY;
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      if (!pointerDragging.current) return;
      pointerDragging.current = false;
      const diffX = e.clientX - touchStartX.current;
      const diffY = e.clientY - touchStartY.current;
      if (Math.abs(diffX) > 55 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
        if (diffX < 0) goToNext();
        else goToPrev();
      }
    },
    [goToNext, goToPrev]
  );

  const handleWheel = useCallback(
    (e) => {
      if (!isDesktopGrid() || wheelLock.current) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > 26 && absX > absY) {
        if (e.deltaX > 0) goToNext();
        else goToPrev();
        wheelLock.current = setTimeout(() => {
          wheelLock.current = null;
        }, 480);
      }
    },
    [goToNext, goToPrev]
  );

  const handleCarouselKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowRight') {
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        goToPrev();
      }
    },
    [goToNext, goToPrev]
  );

  useEffect(() => {
    return () => {
      if (wheelLock.current) clearTimeout(wheelLock.current);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="cricket-section cricket-section--men-shoes"
      aria-labelledby="cricket-heading"
    >
      <svg
          className="cricket-pastel-bg"
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <filter id="cricket-pastel-blur" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
          </defs>
          <g filter="url(#cricket-pastel-blur)">
            <path
              d="M360,-30 L1080,-30 C920,160 720,250 440,210 C320,192 260,90 360,-30 Z"
              fill="#efe6df"
              opacity="0.72"
            />
            <path
              d="M920,750 C1020,520 1200,370 1480,310 L1480,750 Z"
              fill="#f1e8e2"
              opacity="0.7"
            />
          </g>
        </svg>
      <div className="cricket-inner">
        {/* Section Header */}
        <div className="cricket-header">
          <div className="cricket-header-left">
            <div className="cricket-eyebrow-row">
              <span className="cricket-eyebrow">ONE8 FOOTWEAR</span>
              <span className="cricket-eyebrow-line" aria-hidden="true" />
            </div>
            <h2 id="cricket-heading" className="cricket-heading">
              Cricket Collection
            </h2>

            <div className="cricket-tabs" role="tablist" aria-label="Cricket Collection Categories">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'men'}
                className={`cricket-tab${activeTab === 'men' ? ' active' : ''}`}
                onClick={() => setActiveTab('men')}
              >
                Men
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'women'}
                className={`cricket-tab${activeTab === 'women' ? ' active' : ''}`}
                onClick={() => setActiveTab('women')}
              >
                Women
              </button>
            </div>
          </div>

          <div className="cricket-header-right">
            <div className="cricket-description-wrap">
              <span className="cricket-desc-line" aria-hidden="true" />
              <p className="cricket-description">
                Performance footwear built for comfort, control and everyday style.
              </p>
            </div>
            <div className="cricket-nav-controls">
              <button
                type="button"
                className="cricket-arrow-btn prev"
                onClick={goToPrev}
                disabled={currentSlide === 0}
                aria-label="Previous Cricket Collection Slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className="cricket-arrow-btn next"
                onClick={goToNext}
                disabled={currentSlide === totalSlides - 1}
                aria-label="Next Cricket Collection Slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          key={activeTab}
          className="cricket-carousel-viewport cricket-tab-panel"
          tabIndex={0}
          role="region"
          aria-label={`${activeTab === 'men' ? 'Men' : 'Women'} Cricket Collection Carousel`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => { pointerDragging.current = false; }}
          onWheel={handleWheel}
          onKeyDown={handleCarouselKeyDown}
        >
          <div
            className="cricket-carousel-track"
            style={{
              width: `${totalSlides * 100}%`,
              transform: `translate3d(-${(currentSlide * 100) / totalSlides}%, 0, 0)`,
            }}
          >
            {slides.map((slide, slideIdx) => (
              <div
                key={`${activeTab}-${slide.id}`}
                className="cricket-slide"
                style={{ width: `${100 / totalSlides}%` }}
                aria-hidden={currentSlide !== slideIdx}
              >
                <div className="cricket-grid">
                  {slide.products.map((product) => {
                    const isWishlisted = Boolean(wishlist[product.id]);
                    const isInCart = Boolean(cartAdded[product.id]);
                    const isNotified = Boolean(notified[product.id]);

                    return (
                      <article
                        key={product.id}
                        className={`cricket-card cricket-card--${slide.id}${
                          slide.id === 'shoes' ? ' cricket-card--men-shoes' : ''
                        }${
                          slide.id === 'clothing' ? ' cricket-card--men-clothing' : ''
                        }`}
                      >
                        <div className="cricket-card-media">
                          {product.badge && (
                            <span className="cricket-card-badge">{product.badge}</span>
                          )}
                          <button
                            type="button"
                            className={`cricket-wishlist-btn${isWishlisted ? ' active' : ''}`}
                            onClick={() => toggleWishlist(product.id)}
                            aria-label={`Add ${product.name} to wishlist`}
                            aria-pressed={isWishlisted}
                          >
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill={isWishlisted ? 'currentColor' : 'none'}
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </button>

                          <img
                            src={product.image}
                            alt={product.alt}
                            className="cricket-card-img"
                            loading={currentSlide === slideIdx ? 'eager' : 'lazy'}
                            decoding="async"
                            draggable={false}
                          />
                        </div>

                        <div className="cricket-card-body">
                          <span className="cricket-card-category">{product.category}</span>
                          <h3 className="cricket-card-title">{product.name}</h3>

                          {product.rating && product.reviews && (
                            <div className="cricket-card-rating">
                              <span className="cricket-rating-star" aria-hidden="true">★</span>
                              <span className="cricket-rating-val">{product.rating}</span>
                              <span className="cricket-rating-count">({product.reviews})</span>
                            </div>
                          )}

                          {product.price && (
                            <div className="cricket-card-price">{product.price}</div>
                          )}

                          <div className="cricket-card-footer">
                            <div className="cricket-swatches" aria-label="Available colors">
                              {product.swatches?.map((swatch, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="cricket-swatch"
                                  style={{ backgroundColor: swatch.color }}
                                  title={swatch.label}
                                />
                              ))}
                            </div>

                            {product.soldOut ? (
                              <button
                                type="button"
                                className={`cricket-notify-btn${isNotified ? ' active' : ''}`}
                                onClick={() => handleNotifyMe(product.id)}
                                aria-label={`Notify me when ${product.name} is back in stock`}
                                aria-pressed={isNotified}
                              >
                                {isNotified ? 'Notified' : 'Notify Me'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={`cricket-cart-btn${isInCart ? ' active' : ''}`}
                                onClick={() => handleAddToCart(product.id)}
                                aria-label={`Add ${product.name} to cart`}
                                aria-pressed={isInCart}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                  <line x1="3" y1="6" x2="21" y2="6" />
                                  <path d="M16 10a4 4 0 0 1-8 0" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination Indicators */}
        <div className="cricket-pagination" role="tablist" aria-label="Cricket Collection Slides">
          {slides.map((slide, idx) => (
            <button
              key={`${activeTab}-dot-${slide.id}`}
              type="button"
              role="tab"
              aria-selected={currentSlide === idx}
              aria-label={`Show ${slide.title}`}
              className={`cricket-dot${currentSlide === idx ? ' active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(CricketCollection);
