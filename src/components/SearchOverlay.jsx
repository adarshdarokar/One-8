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
import {
  ALL_CATALOG_PRODUCTS,
  TOP_FOOTWEAR_PRODUCTS,
} from '../data/cricketCollectionData.js';
import { pulseTactile, triggerHaptic } from '../utils/haptic.js';
import CricketProductCard from './CricketProductCard.jsx';

const POPULAR_SEARCHES = [
  'Sneakers',
  'Cricket Shoes',
  'Tshirts',
  'Caps',
  'Jackets',
  'Running Shoes',
];

const OVERLAY_KEYWORDS = [
  'Sneakers',
  'Cricket Shoes',
  'Running Shoes',
  'T-Shirts',
  'Jackets',
  'Caps',
];

function normalizeText(str = '') {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function matchesProductQuery(product, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return true;

  // Normalize common plural/compound variants ("tshirts" -> "t shirt", "sneakers" -> "shoe"/"sneaker")
  const tokens = q.split(' ').filter(Boolean);
  const haystack = normalizeText(
    [
      product.name,
      product.category,
      product.color,
      product.description,
      product.alt,
      product.slideType === 'shoes' ? 'shoes footwear sneakers cricket shoes' : 'clothing apparel',
      product.name?.toLowerCase().includes('t-shirt') ||
      product.name?.toLowerCase().includes('tee')
        ? 'tshirt tshirts tee t shirt'
        : '',
      product.name?.toLowerCase().includes('trainer') ||
      product.description?.toLowerCase().includes('running')
        ? 'running shoes'
        : '',
    ]
      .filter(Boolean)
      .join(' ')
  );

  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    if (token.endsWith('s') && token.length > 3 && haystack.includes(token.slice(0, -1))) {
      return true;
    }
    return false;
  });
}

function SearchOverlay({ isOpen, onClose, returnFocusRef }) {
  const [rendered, setRendered] = useState(isOpen);
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [wishlist, setWishlist] = useState({});
  const [cartAdded, setCartAdded] = useState({});
  const [notified, setNotified] = useState({});

  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const keywordRef = useRef(null);
  const typingTlRef = useRef(null);
  const trackRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  // Keep mounted during GSAP exit transition
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
    }
  }, [isOpen]);

  // Lock background scroll & restore exact scroll position + focus on close
  useEffect(() => {
    if (!isOpen) return;

    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 60);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.scrollTo(0, savedScrollYRef.current);
      if (returnFocusRef?.current) {
        try {
          returnFocusRef.current.focus({ preventScroll: true });
        } catch {}
      }
    };
  }, [isOpen, returnFocusRef]);

  // GSAP entrance & exit animations
  useEffect(() => {
    if (!rendered) return;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf([backdrop, panel]);

    if (isOpen) {
      if (prefersReducedMotion) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
        gsap.fromTo(
          panel,
          { opacity: 0, y: -22 },
          { opacity: 1, y: 0, duration: 0.36, ease: 'power3.out', force3D: true }
        );
      }
    } else {
      if (prefersReducedMotion) {
        setRendered(false);
      } else {
        gsap.to(backdrop, { opacity: 0, duration: 0.22, ease: 'power2.inOut' });
        gsap.to(panel, {
          opacity: 0,
          y: -16,
          duration: 0.24,
          ease: 'power2.inOut',
          force3D: true,
          onComplete: () => setRendered(false),
        });
      }
    }
  }, [isOpen, rendered]);

  // Animated "Search for <keyword>" placeholder (stops when user types)
  useEffect(() => {
    if (!rendered || !isOpen) return;
    const kwEl = keywordRef.current;
    if (!kwEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || query) {
      typingTlRef.current?.kill();
      typingTlRef.current = null;
      kwEl.textContent = OVERLAY_KEYWORDS[0];
      return;
    }

    const ctx = gsap.context(() => {
      const state = { len: 0 };
      const tl = gsap.timeline({ repeat: -1 });
      typingTlRef.current = tl;

      OVERLAY_KEYWORDS.forEach((word) => {
        tl.to(state, {
          len: word.length,
          duration: Math.max(0.45, word.length * 0.08),
          ease: 'none',
          onUpdate: () => {
            kwEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        tl.to({}, { duration: 1.05 });
        tl.to(state, {
          len: 0,
          duration: Math.max(0.26, word.length * 0.042),
          ease: 'none',
          onUpdate: () => {
            kwEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        tl.to({}, { duration: 0.22 });
      });
    });

    return () => {
      typingTlRef.current = null;
      ctx.revert();
    };
  }, [rendered, isOpen, query]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        triggerHaptic(12);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const trimmedQuery = query.trim();
  const isFiltering = trimmedQuery.length > 0;

  const displayedProducts = useMemo(() => {
    if (!isFiltering) return TOP_FOOTWEAR_PRODUCTS;
    return ALL_CATALOG_PRODUCTS.filter((p) => matchesProductQuery(p, trimmedQuery));
  }, [isFiltering, trimmedQuery]);

  // Reset carousel scroll to start whenever query changes
  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [trimmedQuery]);

  const handleCloseClick = useCallback(
    (e) => {
      triggerHaptic(12);
      pulseTactile(e.currentTarget, 0.94);
      onClose();
    },
    [onClose]
  );

  const handleChipClick = useCallback((e, term) => {
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setVoiceNote('');
    setQuery(term);
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleVoiceSearch = useCallback((e) => {
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceNote('Voice search is not supported in this browser.');
      return;
    }

    try {
      setVoiceNote('');
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setQuery(transcript.trim());
        }
        setIsListening(false);
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNote('Unable to capture voice input. Please try typing.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNote('Voice search is unavailable right now.');
    }
  }, []);

  // Mouse drag-to-scroll on product carousel
  const handleTrackPointerDown = useCallback((e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, [role="button"]')) return;
    const track = trackRef.current;
    if (!track) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
  }, []);

  const handleTrackPointerMove = useCallback((e) => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 4) state.moved = true;
    track.scrollLeft = state.scrollLeft - dx;
  }, []);

  const handleTrackPointerUp = useCallback(() => {
    dragStateRef.current.active = false;
  }, []);

  // Shared card interaction handlers with haptics + spring pulse
  const handleCardInteract = useCallback((e) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    if (e.target.closest('button, [role="button"]')) return;
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.98);
  }, []);

  const handleToggleWishlist = useCallback((e, id) => {
    e.stopPropagation();
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleAddToCart = useCallback((e, id) => {
    e.stopPropagation();
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setCartAdded((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleNotifyMe = useCallback((e, id) => {
    e.stopPropagation();
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setNotified((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleSwatchInteract = useCallback((e) => {
    e.stopPropagation();
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
  }, []);

  if (!rendered || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search ONE8 Products"
    >
      <div
        ref={backdropRef}
        className="search-overlay-backdrop"
        onClick={() => {
          triggerHaptic(12);
          onClose();
        }}
        aria-hidden="true"
      />

      <div ref={panelRef} className="search-overlay-panel">
        <div className="search-overlay-inner">
          {/* Top Search Input Row */}
          <div className="search-overlay-top">
            <div className="search-overlay-input-wrap">
              <svg
                className="search-overlay-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>

              <div className="search-overlay-field">
                <input
                  ref={inputRef}
                  type="text"
                  className="search-overlay-input"
                  value={query}
                  onChange={(e) => {
                    setVoiceNote('');
                    setQuery(e.target.value);
                  }}
                  aria-label="Search ONE8 products"
                />
                {!query && (
                  <span className="search-overlay-placeholder" aria-hidden="true">
                    Search for&nbsp;
                    <span ref={keywordRef} className="search-overlay-keyword" />
                  </span>
                )}
              </div>

              {query && (
                <button
                  type="button"
                  className="search-overlay-clear"
                  onClick={(e) => {
                    triggerHaptic(12);
                    pulseTactile(e.currentTarget, 0.94);
                    setQuery('');
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Clear search query"
                >
                  ×
                </button>
              )}

              <button
                type="button"
                className={`search-overlay-mic${isListening ? ' is-listening' : ''}`}
                onClick={handleVoiceSearch}
                aria-label="Voice search"
                aria-pressed={isListening}
                title="Voice search"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              className="search-overlay-close"
              onClick={handleCloseClick}
              aria-label="Close search overlay"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {voiceNote && (
            <p className="search-overlay-voice-note" role="status">
              {voiceNote}
            </p>
          )}

          {/* Popular Searches */}
          <div className="search-popular-section">
            <h3 className="search-section-heading">Popular Searches</h3>
            <div className="search-chips-row" role="list" aria-label="Popular Searches">
              {POPULAR_SEARCHES.map((term) => {
                const isActive = normalizeText(query) === normalizeText(term);
                return (
                  <button
                    key={term}
                    type="button"
                    className={`search-chip${isActive ? ' active' : ''}`}
                    onClick={(e) => handleChipClick(e, term)}
                  >
                    {term}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top Products (Footwear only by default) / Filtered Search Results */}
          <div className="search-products-section">
            <div className="search-products-header">
              <h3 className="search-section-heading">
                {isFiltering
                  ? `Search Results (${displayedProducts.length})`
                  : 'Top Products'}
              </h3>
              {isFiltering && (
                <button
                  type="button"
                  className="search-reset-link"
                  onClick={(e) => {
                    triggerHaptic(12);
                    pulseTactile(e.currentTarget, 0.94);
                    setQuery('');
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                >
                  Show Top Footwear
                </button>
              )}
            </div>

            {displayedProducts.length > 0 ? (
              <div
                ref={trackRef}
                className="search-carousel-track"
                onPointerDown={handleTrackPointerDown}
                onPointerMove={handleTrackPointerMove}
                onPointerUp={handleTrackPointerUp}
                onPointerLeave={handleTrackPointerUp}
              >
                {displayedProducts.map((product) => (
                  <div key={product.id} className="search-carousel-item">
                    <CricketProductCard
                      product={product}
                      slideType={product.slideType}
                      isWishlisted={Boolean(wishlist[product.id])}
                      isInCart={Boolean(cartAdded[product.id])}
                      isNotified={Boolean(notified[product.id])}
                      eagerImage
                      onCardInteract={handleCardInteract}
                      onToggleWishlist={handleToggleWishlist}
                      onAddToCart={handleAddToCart}
                      onNotifyMe={handleNotifyMe}
                      onSwatchInteract={handleSwatchInteract}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="search-empty-state">
                <p className="search-empty-title">
                  No matching products found for &ldquo;{trimmedQuery}&rdquo;
                </p>
                <p className="search-empty-subtitle">
                  Try searching for Sneakers, Cricket Shoes, Seam, Polo, or T-Shirts.
                </p>
                <button
                  type="button"
                  className="search-empty-btn"
                  onClick={(e) => {
                    triggerHaptic(12);
                    pulseTactile(e.currentTarget, 0.94);
                    setQuery('');
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                >
                  Reset Search
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default memo(SearchOverlay);
