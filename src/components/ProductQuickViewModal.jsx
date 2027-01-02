import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ALL_CATALOG_PRODUCTS } from '../data/cricketCollectionData.js';
import { useQuickView } from '../context/QuickViewContext.jsx';
import { pulseTactile, triggerHaptic } from '../utils/haptic.js';

const MEN_SHOE_SIZES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'];
const WOMEN_SHOE_SIZES = ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'];
const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function getSizesForProduct(product) {
  if (!product) return [];
  const cat = (product.category || '').toUpperCase();
  const isShoes =
    product.slideType === 'shoes' || cat.includes('CRICKET');
  const isClothing =
    product.slideType === 'clothing' ||
    cat.includes('LIFESTYLE') ||
    cat.includes('PERFORMANCE');

  if (isShoes) {
    return cat.includes('WOMEN') ? WOMEN_SHOE_SIZES : MEN_SHOE_SIZES;
  }
  if (isClothing) {
    return CLOTHING_SIZES;
  }
  return [];
}

function ProductQuickViewModal() {
  const { activeProduct, closeQuickView, addToBag, cartCount } = useQuickView();
  const [renderedProduct, setRenderedProduct] = useState(activeProduct);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [showFullDetails, setShowFullDetails] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');

  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const isOpen = Boolean(activeProduct);

  // Sync local selection state whenever a new product opens
  useEffect(() => {
    if (!activeProduct) return;
    setRenderedProduct(activeProduct);
    setSelectedColorIdx(0);
    const sizes = getSizesForProduct(activeProduct);
    setSelectedSize(sizes.length > 0 && !activeProduct.soldOut ? sizes[1] || sizes[0] : '');
    setGalleryIdx(0);
    setShowFullDetails(false);
    setShowSizeGuide(false);
    setAddedFeedback(false);
    setValidationMsg('');
  }, [activeProduct]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // Prevent background scrolling when modal opens directly from page (not SearchOverlay)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const focusRaf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(focusRaf);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // GSAP entrance & exit animations (fade + subtle scale, GPU composited)
  useEffect(() => {
    if (!renderedProduct) return;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf([backdrop, dialog]);

    if (isOpen) {
      if (prefersReducedMotion) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(dialog, { opacity: 1, scale: 1 });
      } else {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: 'power2.out' }
        );
        gsap.fromTo(
          dialog,
          { opacity: 0, scale: 0.96 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.28,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform',
          }
        );
      }
    } else {
      if (prefersReducedMotion) {
        setRenderedProduct(null);
      } else {
        gsap.to(backdrop, { opacity: 0, duration: 0.18, ease: 'power2.inOut' });
        gsap.to(dialog, {
          opacity: 0,
          scale: 0.96,
          duration: 0.2,
          ease: 'power2.inOut',
          force3D: true,
          onComplete: () => setRenderedProduct(null),
        });
      }
    }
  }, [isOpen, renderedProduct]);

  // Escape key to close (capture phase so SearchOverlay underneath stays open)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        triggerHaptic(12);
        closeQuickView();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, closeQuickView]);

  const swatches = renderedProduct?.swatches || [];
  const selectedSwatch = swatches[selectedColorIdx] || swatches[0] || null;

  // Match real sibling variant in ALL_CATALOG_PRODUCTS if one exists for the selected color
  const activeVariant = useMemo(() => {
    if (!renderedProduct) return null;
    if (!selectedSwatch) return renderedProduct;

    const match = ALL_CATALOG_PRODUCTS.find(
      (p) =>
        p.name === renderedProduct.name &&
        p.category === renderedProduct.category &&
        (p.color?.toLowerCase() === selectedSwatch.label?.toLowerCase() ||
          p.alt?.toLowerCase().includes(selectedSwatch.label?.toLowerCase()))
    );
    return match || renderedProduct;
  }, [renderedProduct, selectedSwatch]);

  // Build gallery from existing high-res images (active variant + sibling colorways)
  const galleryImages = useMemo(() => {
    if (!renderedProduct) return [];
    const list = [];
    const seen = new Set();

    const addImage = (src, alt) => {
      if (src && !seen.has(src)) {
        seen.add(src);
        list.push({ src, alt: alt || renderedProduct.alt });
      }
    };

    if (activeVariant) addImage(activeVariant.image, activeVariant.alt);
    if (Array.isArray(renderedProduct.images)) {
      renderedProduct.images.forEach((src) => addImage(src, renderedProduct.alt));
    }
    ALL_CATALOG_PRODUCTS.forEach((p) => {
      if (p.name === renderedProduct.name && p.category === renderedProduct.category) {
        addImage(p.image, p.alt);
      }
    });

    return list;
  }, [renderedProduct, activeVariant]);

  useEffect(() => {
    setGalleryIdx(0);
  }, [activeVariant?.id]);

  const sizes = useMemo(() => getSizesForProduct(activeVariant), [activeVariant]);
  const isSoldOut = Boolean(activeVariant?.soldOut);

  const goPrevImage = useCallback(
    (e) => {
      if (galleryImages.length <= 1) return;
      triggerHaptic(12);
      if (e?.currentTarget) pulseTactile(e.currentTarget, 0.94);
      setGalleryIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    },
    [galleryImages.length]
  );

  const goNextImage = useCallback(
    (e) => {
      if (galleryImages.length <= 1) return;
      triggerHaptic(12);
      if (e?.currentTarget) pulseTactile(e.currentTarget, 0.94);
      setGalleryIdx((prev) => (prev + 1) % galleryImages.length);
    },
    [galleryImages.length]
  );

  const handleTouchStart = useCallback((e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (galleryImages.length <= 1) return;
      const diffX = e.changedTouches[0].clientX - touchStartX.current;
      const diffY = e.changedTouches[0].clientY - touchStartY.current;
      if (Math.abs(diffX) > 36 && Math.abs(diffX) > Math.abs(diffY) * 1.15) {
        if (diffX < 0) goNextImage();
        else goPrevImage();
      }
    },
    [galleryImages.length, goNextImage, goPrevImage]
  );

  const handleAddToBag = useCallback(
    (e) => {
      if (!activeVariant || isSoldOut) return;
      if (sizes.length > 0 && !selectedSize) {
        setValidationMsg('Please select a size.');
        return;
      }
      if (swatches.length > 0 && !selectedSwatch) {
        setValidationMsg('Please select a colour.');
        return;
      }

      setValidationMsg('');
      pulseTactile(e.currentTarget, 0.94);
      const res = addToBag({
        product: activeVariant,
        color: selectedSwatch?.label || activeVariant.color || '',
        size: selectedSize,
      });

      if (res.added) {
        setAddedFeedback(true);
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = setTimeout(() => setAddedFeedback(false), 1800);
      }
    },
    [activeVariant, isSoldOut, sizes.length, selectedSize, swatches.length, selectedSwatch, addToBag]
  );

  if (!renderedProduct || typeof document === 'undefined') return null;

  const currentMedia = galleryImages[galleryIdx] || galleryImages[0];
  const counterLabel = `${String(galleryIdx + 1).padStart(2, '0')} / ${String(
    Math.max(1, galleryImages.length)
  ).padStart(2, '0')}`;
  const progressPct =
    galleryImages.length > 0 ? ((galleryIdx + 1) / galleryImages.length) * 100 : 100;

  return createPortal(
    <div
      className="qv-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qv-product-title"
    >
      <div
        ref={backdropRef}
        className="qv-backdrop"
        onClick={() => {
          triggerHaptic(12);
          closeQuickView();
        }}
        aria-hidden="true"
      />

      <div ref={dialogRef} className="qv-dialog">
        <button
          ref={closeBtnRef}
          type="button"
          className="qv-close-btn"
          onClick={(e) => {
            triggerHaptic(12);
            pulseTactile(e.currentTarget, 0.94);
            closeQuickView();
          }}
          aria-label="Close product quick view"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="qv-grid">
          {/* Left Column — Product Gallery */}
          <div
            className="qv-gallery"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src="/assets/logo/one18.png"
              alt="ONE8"
              className="qv-brand-mark"
              loading="eager"
              decoding="async"
              draggable={false}
            />

            <div className="qv-main-stage">
              {currentMedia && (
                <img
                  key={currentMedia.src}
                  src={currentMedia.src}
                  alt={currentMedia.alt}
                  className="qv-main-img"
                  decoding="async"
                  draggable={false}
                />
              )}

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    className="qv-gallery-arrow prev"
                    onClick={goPrevImage}
                    aria-label="Previous product image"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="qv-gallery-arrow next"
                    onClick={goNextImage}
                    aria-label="Next product image"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            <div className="qv-gallery-meta">
              <div className="qv-counter-row">
                <span className="qv-counter-text">{counterLabel}</span>
                <div className="qv-progress-track" aria-hidden="true">
                  <div
                    className="qv-progress-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {galleryImages.length > 1 && (
                <div className="qv-thumbs" role="tablist" aria-label="Product thumbnails">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      role="tab"
                      aria-selected={galleryIdx === idx}
                      aria-label={`View product image ${idx + 1}`}
                      className={`qv-thumb-btn${galleryIdx === idx ? ' active' : ''}`}
                      onClick={(e) => {
                        triggerHaptic(12);
                        pulseTactile(e.currentTarget, 0.94);
                        setGalleryIdx(idx);
                      }}
                    >
                      <img
                        src={img.src}
                        alt=""
                        className="qv-thumb-img"
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column — Product Information */}
          <div className="qv-details">
            <button
              type="button"
              className="qv-full-details-link"
              onClick={(e) => {
                triggerHaptic(12);
                pulseTactile(e.currentTarget, 0.96);
                setShowFullDetails((prev) => !prev);
              }}
              aria-expanded={showFullDetails}
            >
              <span>See Full Product Details</span>
              <span aria-hidden="true">→</span>
            </button>

            <h2 id="qv-product-title" className="qv-title">
              {activeVariant?.name}
            </h2>

            {activeVariant?.price && (
              <div className="qv-price">{activeVariant.price}</div>
            )}

            {showFullDetails && (
              <div className="qv-details-drawer">
                <p className="qv-details-cat">{activeVariant?.category}</p>
                {activeVariant?.description && (
                  <p className="qv-details-desc">{activeVariant.description}</p>
                )}
                {activeVariant?.rating && activeVariant?.reviews && (
                  <p className="qv-details-rating">
                    ★ {activeVariant.rating} ({activeVariant.reviews})
                  </p>
                )}
              </div>
            )}

            {/* Colour Selection */}
            {swatches.length > 0 && (
              <div className="qv-section">
                <div className="qv-label-row">
                  <span className="qv-label">Colour:</span>
                  <span className="qv-label-value">
                    {selectedSwatch?.label || activeVariant?.color}
                  </span>
                </div>
                <div className="qv-swatch-list" role="radiogroup" aria-label="Select colour">
                  {swatches.map((swatch, idx) => {
                    const active = idx === selectedColorIdx;
                    return (
                      <button
                        key={`${swatch.label}-${idx}`}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`Colour ${swatch.label}`}
                        className={`qv-swatch-btn${active ? ' active' : ''}`}
                        onClick={(e) => {
                          triggerHaptic(12);
                          pulseTactile(e.currentTarget, 0.94);
                          setSelectedColorIdx(idx);
                          setValidationMsg('');
                        }}
                      >
                        <span
                          className="qv-swatch-dot"
                          style={{ backgroundColor: swatch.color }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div className="qv-section">
                <div className="qv-label-row qv-label-row--between">
                  <div>
                    <span className="qv-label">Size:</span>
                    {selectedSize && (
                      <span className="qv-label-value"> {selectedSize}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="qv-size-guide-btn"
                    onClick={(e) => {
                      triggerHaptic(12);
                      pulseTactile(e.currentTarget, 0.96);
                      setShowSizeGuide((prev) => !prev);
                    }}
                    aria-expanded={showSizeGuide}
                  >
                    Size Guide
                  </button>
                </div>

                <div className="qv-size-grid" role="radiogroup" aria-label="Select size">
                  {sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={isSoldOut}
                        className={`qv-size-btn${isSelected ? ' active' : ''}${
                          isSoldOut ? ' disabled' : ''
                        }`}
                        onClick={(e) => {
                          if (isSoldOut) return;
                          triggerHaptic(12);
                          pulseTactile(e.currentTarget, 0.94);
                          setSelectedSize(size);
                          setValidationMsg('');
                        }}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                {showSizeGuide && (
                  <p className="qv-size-guide-note">
                    {sizes[0].startsWith('UK')
                      ? 'Standard UK footwear sizing. True to size for everyday and cricket wear.'
                      : 'Regular / athletic ONE8 fit. Size up if you prefer a looser drape.'}
                  </p>
                )}
              </div>
            )}

            {validationMsg && (
              <p className="qv-validation-msg" role="alert">
                {validationMsg}
              </p>
            )}

            <div className="qv-actions">
              <button
                type="button"
                className={`qv-add-btn${addedFeedback ? ' is-added' : ''}${
                  isSoldOut ? ' is-disabled' : ''
                }`}
                disabled={isSoldOut}
                onClick={handleAddToBag}
              >
                <span>
                  {isSoldOut
                    ? 'Currently Sold Out'
                    : addedFeedback
                    ? `Added to Bag (${cartCount})`
                    : 'Add to Bag'}
                </span>
                {!isSoldOut && (
                  <svg
                    className="qv-add-arrow"
                    width="16"
                    height="16"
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
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default memo(ProductQuickViewModal);
