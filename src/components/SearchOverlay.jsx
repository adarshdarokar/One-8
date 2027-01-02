import React, {
  memo,
  startTransition,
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
import { useQuickView } from '../context/QuickViewContext.jsx';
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

function CategoryChipIcon({ term }) {
  const props = {
    className: 'search-chip-icon',
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (term) {
    case 'Sneakers':
      return (
        <svg {...props}>
          <path d="M3 16h18v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2z" />
          <path d="M4 16l2.5-7 3.5 2 3-4 4 5h2a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case 'Cricket Shoes':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M7.5 4.8c2.2 4.2 2.2 10.2 0 14.4" />
          <path d="M16.5 4.8c-2.2 4.2-2.2 10.2 0 14.4" />
        </svg>
      );
    case 'Tshirts':
      return (
        <svg {...props}>
          <path d="M6 4l3-1.5a3 3 0 0 0 6 0L18 4l3 3-2.5 3L17 8.5V20H7V8.5L5.5 10 3 7l3-3z" />
        </svg>
      );
    case 'Caps':
      return (
        <svg {...props}>
          <path d="M4 14a8 8 0 0 1 16 0v2H4v-2z" />
          <path d="M16 14h5c.5 1.5-.5 2-2 2h-3" />
        </svg>
      );
    case 'Jackets':
      return (
        <svg {...props}>
          <path d="M8 3l4 2 4-2 4 3-1.5 5-2-.8V20H7.5v-9.8l-2 .8L4 6l4-3z" />
          <line x1="12" y1="5" x2="12" y2="20" />
        </svg>
      );
    case 'Running Shoes':
      return (
        <svg {...props}>
          <path d="M3 17h18v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2z" />
          <path d="M5 17l2-6 4 2 4-4 3 4h2a1 1 0 0 1 1 1v3" />
          <line x1="2" y1="12" x2="5" y2="12" />
        </svg>
      );
    default:
      return null;
  }
}

function normalizeText(str = '') {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function matchesProductQuery(product, normalizedQuery) {
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const haystack = product._haystack || '';

  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    if (token.endsWith('s') && token.length > 3 && haystack.includes(token.slice(0, -1))) {
      return true;
    }
    return false;
  });
}

/**
 * Isolated animated placeholder so GSAP typing never causes input or product cards to re-render.
 */
const SearchAnimatedPlaceholder = memo(function SearchAnimatedPlaceholder({ active }) {
  const keywordRef = useRef(null);

  useEffect(() => {
    const kwEl = keywordRef.current;
    if (!kwEl || !active) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      kwEl.textContent = OVERLAY_KEYWORDS[0];
      return;
    }

    const ctx = gsap.context(() => {
      const state = { len: 0 };
      const tl = gsap.timeline({ repeat: -1 });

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

    return () => ctx.revert();
  }, [active]);

  return (
    <span className="search-overlay-placeholder" aria-hidden="true">
      Search for&nbsp;
      <span ref={keywordRef} className="search-overlay-keyword" />
    </span>
  );
});

/**
 * Completely isolated Search Input Bar.
 * Local `text` updates synchronously at display refresh rate (60/90/120/144Hz+)
 * while product filtering is debounced (150ms) and wrapped in startTransition.
 */
const SearchInputBar = memo(function SearchInputBar({
  isOpen,
  externalQuery,
  inputRef,
  onDebouncedQuery,
  onCloseClick,
  onVoiceResult,
}) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const debounceRef = useRef(null);
  const recognitionRef = useRef(null);

  // Sync when Popular Search chip or Reset Search updates externalQuery
  useEffect(() => {
    setText(externalQuery);
  }, [externalQuery]);

  // Abort voice recognition and clean up handlers on close
  useEffect(() => {
    if (!isOpen && recognitionRef.current) {
      const rec = recognitionRef.current;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onspeechend = null;
      try {
        rec.abort();
      } catch {}
      recognitionRef.current = null;
      setIsListening(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (recognitionRef.current) {
        const rec = recognitionRef.current;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.onspeechend = null;
        try {
          rec.abort();
        } catch {}
        recognitionRef.current = null;
      }
    };
  }, []);

  const handleChange = useCallback(
    (e) => {
      const next = e.target.value;
      setText(next);
      if (voiceNote) setVoiceNote('');
      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!next.trim()) {
        startTransition(() => onDebouncedQuery(''));
        return;
      }

      debounceRef.current = setTimeout(() => {
        startTransition(() => onDebouncedQuery(next));
      }, 150);
    },
    [onDebouncedQuery, voiceNote]
  );

  const handleClear = useCallback(
    (e) => {
      triggerHaptic(12);
      pulseTactile(e.currentTarget, 0.94);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      setText('');
      setVoiceNote('');
      startTransition(() => onDebouncedQuery(''));
      inputRef.current?.focus({ preventScroll: true });
    },
    [onDebouncedQuery, inputRef]
  );

  const handleVoiceSearch = useCallback(
    (e) => {
      triggerHaptic(12);
      pulseTactile(e.currentTarget, 0.94);

      // Toggle off cleanly if already listening
      if (isListening && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
        return;
      }

      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setVoiceNote('Voice search requires an HTTPS connection or localhost.');
        return;
      }

      const SpeechRecognition =
        typeof window !== 'undefined' &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (!SpeechRecognition) {
        setVoiceNote('Voice search is not supported in this browser. Try Chrome or Edge.');
        return;
      }

      try {
        if (recognitionRef.current) {
          const prev = recognitionRef.current;
          prev.onresult = null;
          prev.onerror = null;
          prev.onend = null;
          prev.onspeechend = null;
          try {
            prev.abort();
          } catch {}
          recognitionRef.current = null;
        }

        setVoiceNote('');
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.lang = 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        setIsListening(true);

        recognition.onresult = (event) => {
          let transcript = '';
          let isFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) isFinal = true;
          }
          const clean = transcript.trim();
          if (clean) {
            setText(clean);
            if (isFinal) {
              onVoiceResult(clean);
            } else {
              startTransition(() => onDebouncedQuery(clean));
            }
          }
        };

        recognition.onspeechend = () => {
          try {
            recognition.stop();
          } catch {}
        };

        recognition.onerror = (event) => {
          const errCode = event?.error;
          setIsListening(false);
          recognitionRef.current = null;
          if (errCode === 'aborted') return;
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            setVoiceNote('Microphone permission denied. Please allow microphone access.');
          } else if (errCode === 'audio-capture') {
            setVoiceNote('No microphone found. Please connect a microphone and try again.');
          } else if (errCode === 'network') {
            setVoiceNote('Network error during voice recognition. Please check your connection.');
          } else if (errCode === 'no-speech') {
            setVoiceNote('No speech detected. Tap the microphone and speak clearly.');
          } else {
            setVoiceNote('Unable to capture voice input. Please try typing.');
          }
        };

        recognition.onend = () => {
          recognition.onresult = null;
          recognition.onerror = null;
          recognition.onend = null;
          recognition.onspeechend = null;
          recognitionRef.current = null;
          setIsListening(false);
        };

        recognition.start();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        setVoiceNote('Voice search could not start. Check microphone permissions.');
      }
    },
    [isListening, onDebouncedQuery, onVoiceResult]
  );

  return (
    <>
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
              value={text}
              onChange={handleChange}
              aria-label="Search ONE8 products"
            />
            {!text &&
              (isListening ? (
                <span className="search-overlay-listening" aria-live="polite">
                  Listening...
                </span>
              ) : (
                <SearchAnimatedPlaceholder active={isOpen} />
              ))}
          </div>

          {text && (
            <button
              type="button"
              className="search-overlay-clear"
              onClick={handleClear}
              aria-label="Clear search query"
            >
              ×
            </button>
          )}

          <span className="search-overlay-divider" aria-hidden="true" />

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
          onClick={onCloseClick}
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
    </>
  );
});

function SearchOverlay({ isOpen, onClose, returnFocusRef }) {
  // Pre-warm overlay during idle after initial page load for instant 0ms first open
  const [warmMounted, setWarmMounted] = useState(isOpen);
  const [filterQuery, setFilterQuery] = useState('');
  const [chipSyncQuery, setChipSyncQuery] = useState('');
  const [wishlist, setWishlist] = useState({});
  const [notified, setNotified] = useState({});
  const { openQuickView, cartAddedMap } = useQuickView();

  const rootRef = useRef(null);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const trackRef = useRef(null);
  const dragRafRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, targetLeft: 0, moved: false });

  useEffect(() => {
    if (isOpen) {
      setWarmMounted(true);
      return;
    }
    if (warmMounted) return;

    const warm = () => setWarmMounted(true);
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(warm, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(warm, 850);
    return () => clearTimeout(timer);
  }, [isOpen, warmMounted]);

  // Lock background scroll without padding/scrollTo reflows, and restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const focusRaf = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(focusRaf);
      document.documentElement.style.overflow = prevOverflow;
      if (returnFocusRef?.current) {
        try {
          returnFocusRef.current.focus({ preventScroll: true });
        } catch {}
      }
    };
  }, [isOpen, returnFocusRef]);

  // Compositor-only GSAP entrance/exit (transform + opacity, native display refresh rate)
  useEffect(() => {
    if (!warmMounted) return;
    const root = rootRef.current;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!root || !backdrop || !panel) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf([backdrop, panel]);

    if (isOpen) {
      root.classList.remove('is-closed');
      if (prefersReducedMotion) {
        gsap.set(backdrop, { opacity: 1 });
        gsap.set(panel, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.18, ease: 'power2.out' }
        );
        gsap.fromTo(
          panel,
          { opacity: 0, y: -14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform',
          }
        );
      }
    } else {
      if (prefersReducedMotion) {
        root.classList.add('is-closed');
      } else {
        gsap.to(backdrop, { opacity: 0, duration: 0.15, ease: 'power2.inOut' });
        gsap.to(panel, {
          opacity: 0,
          y: -10,
          duration: 0.16,
          ease: 'power2.inOut',
          force3D: true,
          onComplete: () => {
            root.classList.add('is-closed');
          },
        });
      }
    }
  }, [isOpen, warmMounted]);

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

  const normalizedFilter = useMemo(() => normalizeText(filterQuery), [filterQuery]);
  const isFiltering = normalizedFilter.length > 0;

  const displayedProducts = useMemo(() => {
    if (!isFiltering) return TOP_FOOTWEAR_PRODUCTS;
    return ALL_CATALOG_PRODUCTS.filter((p) => matchesProductQuery(p, normalizedFilter));
  }, [isFiltering, normalizedFilter]);

  useEffect(() => {
    if (!isOpen || !trackRef.current) return;
    const raf = requestAnimationFrame(() => {
      if (trackRef.current) trackRef.current.scrollLeft = 0;
    });
    return () => cancelAnimationFrame(raf);
  }, [normalizedFilter, isOpen]);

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
    setChipSyncQuery(term);
    setFilterQuery(term);
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleReset = useCallback((e) => {
    triggerHaptic(12);
    pulseTactile(e.currentTarget, 0.94);
    setChipSyncQuery('');
    setFilterQuery('');
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const handleVoiceResult = useCallback((transcript) => {
    setChipSyncQuery(transcript);
    setFilterQuery(transcript);
  }, []);

  const handleTrackPointerDown = useCallback((e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, [role="button"]')) return;
    const track = trackRef.current;
    if (!track) return;
    // Do not intercept clicks on the native horizontal scrollbar area
    if (e.clientY > track.getBoundingClientRect().top + track.clientHeight) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
      targetLeft: track.scrollLeft,
      moved: false,
    };
  }, []);

  const handleTrackPointerMove = useCallback((e) => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    const dx = e.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 4) {
      state.moved = true;
      track.classList.add('is-dragging');
    }
    state.targetLeft = state.scrollLeft - dx;
    if (dragRafRef.current === null) {
      dragRafRef.current = requestAnimationFrame(() => {
        dragRafRef.current = null;
        if (trackRef.current && dragStateRef.current.active) {
          trackRef.current.scrollLeft = dragStateRef.current.targetLeft;
        }
      });
    }
  }, []);

  const handleTrackPointerUp = useCallback(() => {
    dragStateRef.current.active = false;
    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    trackRef.current?.classList.remove('is-dragging');
  }, []);

  useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) {
        cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = null;
      }
    };
  }, []);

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
    const prod = ALL_CATALOG_PRODUCTS.find((p) => p.id === id);
    if (prod) {
      openQuickView(prod, e.currentTarget);
    }
  }, [openQuickView]);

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

  if (!warmMounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={rootRef}
      className="search-overlay is-closed"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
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
          <SearchInputBar
            isOpen={isOpen}
            externalQuery={chipSyncQuery}
            inputRef={inputRef}
            onDebouncedQuery={setFilterQuery}
            onCloseClick={handleCloseClick}
            onVoiceResult={handleVoiceResult}
          />

          {/* Popular Searches */}
          <div className="search-popular-section">
            <div className="search-heading-row">
              <h3 className="search-section-heading">POPULAR SEARCHES</h3>
              <span className="search-heading-line" aria-hidden="true" />
            </div>
            <div className="search-chips-row" role="list" aria-label="Popular Searches">
              {POPULAR_SEARCHES.map((term) => {
                const isActive = normalizedFilter === normalizeText(term);
                return (
                  <button
                    key={term}
                    type="button"
                    className={`search-chip${isActive ? ' active' : ''}`}
                    onClick={(e) => handleChipClick(e, term)}
                  >
                    <CategoryChipIcon term={term} />
                    <span>{term}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top Products (Footwear only by default) / Filtered Search Results */}
          <div className="search-products-section">
            <div className="search-heading-row">
              <h3 className="search-section-heading">
                {isFiltering ? (
                  <>
                    SEARCH RESULTS{' '}
                    <span className="search-results-count">
                      ({displayedProducts.length})
                    </span>
                  </>
                ) : (
                  'TOP PRODUCTS'
                )}
              </h3>
              <span className="search-heading-line" aria-hidden="true" />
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
                {displayedProducts.map((product, idx) => (
                  <div key={product.id} className="search-carousel-item">
                    <CricketProductCard
                      product={product}
                      slideType={product.slideType}
                      isWishlisted={Boolean(wishlist[product.id])}
                      isInCart={Boolean(cartAddedMap[product.id])}
                      isNotified={Boolean(notified[product.id])}
                      eagerImage={isFiltering || idx < 5}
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
                  No matching products found for &ldquo;{filterQuery.trim()}&rdquo;
                </p>
                <p className="search-empty-subtitle">
                  Try searching for Sneakers, Cricket Shoes, Seam, Polo, or T-Shirts.
                </p>
                <button
                  type="button"
                  className="search-empty-btn"
                  onClick={handleReset}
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
