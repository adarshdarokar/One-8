import React, { memo, useCallback, useRef, useState } from 'react';
import { CRICKET_SLIDES } from '../data/cricketCollectionData.js';

/**
 * CricketCollection Component for ONE8.
 * Renders the two-slide MEN Cricket Collection showcase (Slide 1: Shoes, Slide 2: Clothing)
 * immediately after THE ONE8 COLLECTION section.
 * WOMEN tab remains visible but disabled until women's assets are ready.
 */
function CricketCollection() {
  const [activeTab] = useState('men');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [wishlist, setWishlist] = useState({});
  const [cartAdded, setCartAdded] = useState({});
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const totalSlides = CRICKET_SLIDES.length;

  const goToPrev = useCallback(() => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentSlide((prev) => Math.min(totalSlides - 1, prev + 1));
  }, [totalSlides]);

  const toggleWishlist = useCallback((id) => {
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleAddToCart = useCallback((id) => {
    setCartAdded((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      const diffX = e.changedTouches[0].clientX - touchStartX.current;
      const diffY = e.changedTouches[0].clientY - touchStartY.current;
      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) goToNext();
        else goToPrev();
      }
    },
    [goToNext, goToPrev]
  );

  return (
    <section className="cricket-section" aria-labelledby="cricket-heading">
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
              >
                Men
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={false}
                aria-disabled="true"
                disabled
                className="cricket-tab disabled"
                title="Coming Soon"
              >
                Women
              </button>
            </div>
          </div>

          <div className="cricket-header-right">
            <p className="cricket-description">
              Performance footwear built for comfort, control and everyday style.
            </p>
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

        {/* Two-Slide Horizontal Carousel */}
        <div
          className="cricket-carousel-viewport"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="cricket-carousel-track"
            style={{ transform: `translate3d(-${currentSlide * 50}%, 0, 0)` }}
          >
            {CRICKET_SLIDES.map((slide, slideIdx) => (
              <div
                key={slide.id}
                className="cricket-slide"
                aria-hidden={currentSlide !== slideIdx}
              >
                <div className="cricket-grid">
                  {slide.products.map((product) => {
                    const isWishlisted = Boolean(wishlist[product.id]);
                    const isInCart = Boolean(cartAdded[product.id]);

                    return (
                      <article key={product.id} className={`cricket-card cricket-card--${slide.id}`}>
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
                            decoding={currentSlide === slideIdx ? 'sync' : 'async'}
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

        {/* Two Pagination Indicators */}
        <div className="cricket-pagination" role="tablist" aria-label="Cricket Collection Slides">
          {CRICKET_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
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
