import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { gsap } from 'gsap';
import MegaMenu from './MegaMenu.jsx';
import SearchOverlay from './SearchOverlay.jsx';

const NAV_ITEMS = [
  { id: 'featured', label: 'Featured', hasMenu: true },
  { id: 'women', label: 'Women', hasMenu: true },
  { id: 'men', label: 'Men', hasMenu: true },
  { id: 'kids', label: 'Kids', hasMenu: false },
];

const SEARCH_KEYWORDS = [
  'Caps',
  'Cricket',
  'Jackets',
  'Running Shoes',
  'Sneakers',
  'Cricket Shoes',
  'T-Shirts',
];

function Navbar({ isLoaded, onSearchOverlayChange }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHovered, setNavHovered] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);

  const closeTimeout = useRef(null);
  const scrollFrame = useRef(null);
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
  const searchInputRef = useRef(null);
  const returnFocusRef = useRef(null);
  const typedKeywordRef = useRef(null);
  const typingTimelineRef = useRef(null);

  const isWhiteState =
    (navHovered || menuOpen || scrolled || searchFocused) && !mobileMenuOpen;

  const openMegaMenu = useCallback((menuId) => {
    if (window.innerWidth <= 768) return;
    clearTimeout(closeTimeout.current);
    setHoveredNav(menuId);
    if (menuId === 'kids') {
      setMenuOpen(false);
      setActiveMenu(null);
      return;
    }
    setActiveMenu(menuId);
    setMenuOpen(true);
  }, []);

  const handleHeaderEnter = useCallback(() => {
    clearTimeout(closeTimeout.current);
    setNavHovered(true);
  }, []);

  const handleHeaderLeave = useCallback(() => {
    clearTimeout(closeTimeout.current);
    setHoveredNav(null);
    closeTimeout.current = setTimeout(() => {
      setNavHovered(false);
      setMenuOpen(false);
      setActiveMenu(null);
    }, 140);
  }, []);

  // Optimized scroll handling
  useEffect(() => {
    const handleScroll = () => {
      if (scrollFrame.current !== null) return;
      scrollFrame.current = requestAnimationFrame(() => {
        const isScrolled = window.scrollY > 50;
        setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
        scrollFrame.current = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame.current !== null) {
        cancelAnimationFrame(scrollFrame.current);
        scrollFrame.current = null;
      }
      clearTimeout(closeTimeout.current);
    };
  }, []);

  // Sync body scroll-lock class with mobile drawer state
  useEffect(() => {
    document.body.classList.toggle('mobile-menu-open', mobileMenuOpen);
    return () => document.body.classList.remove('mobile-menu-open');
  }, [mobileMenuOpen]);

  // Register global resize and Escape listeners once on mount
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setMenuOpen(false);
        setActiveMenu(null);
        setNavHovered(false);
        setHoveredNav(null);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // GSAP infinite character-by-character typing & deleting animation
  useEffect(() => {
    const keywordEl = typedKeywordRef.current;
    if (!keywordEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      keywordEl.textContent = SEARCH_KEYWORDS[0];
      return;
    }

    const ctx = gsap.context(() => {
      const state = { len: 0 };
      const tl = gsap.timeline({ repeat: -1 });
      typingTimelineRef.current = tl;

      SEARCH_KEYWORDS.forEach((word) => {
        tl.to(state, {
          len: word.length,
          duration: Math.max(0.45, word.length * 0.085),
          ease: 'none',
          onUpdate: () => {
            keywordEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        tl.to({}, { duration: 1.15 });
        tl.to(state, {
          len: 0,
          duration: Math.max(0.28, word.length * 0.045),
          ease: 'none',
          onUpdate: () => {
            keywordEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        tl.to({}, { duration: 0.25 });
      });
    });

    const handleVisibility = () => {
      const tl = typingTimelineRef.current;
      if (!tl) return;
      if (document.hidden) {
        tl.pause();
      } else if (
        document.activeElement !== searchInputRef.current &&
        !searchInputRef.current?.value
      ) {
        tl.play();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      typingTimelineRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleSearchBoxClick = useCallback((e) => {
    typingTimelineRef.current?.pause();
    returnFocusRef.current = searchInputRef.current || e.currentTarget;
    setMenuOpen(false);
    setActiveMenu(null);
    setSearchOverlayOpen(true);
    onSearchOverlayChange?.(true);
  }, [onSearchOverlayChange]);

  const handleCompactSearchClick = useCallback((e) => {
    returnFocusRef.current = e.currentTarget;
    setMobileMenuOpen(false);
    setMenuOpen(false);
    setActiveMenu(null);
    setSearchOverlayOpen(true);
    onSearchOverlayChange?.(true);
  }, [onSearchOverlayChange]);

  const handleCloseSearchOverlay = useCallback(() => {
    setSearchOverlayOpen(false);
    onSearchOverlayChange?.(false);
    setSearchFocused(false);
    if (!searchInputRef.current?.value) {
      typingTimelineRef.current?.play();
    }
  }, [onSearchOverlayChange]);

  const handleSearchFocus = useCallback(() => {
    setSearchFocused(true);
    typingTimelineRef.current?.pause();
  }, []);

  const handleSearchBlur = useCallback((e) => {
    setSearchFocused(false);
    if (!e.target.value) {
      typingTimelineRef.current?.play();
    }
  }, []);

  // GSAP smooth left-side slide-in/out & staggered menu-item animations
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = drawer.querySelectorAll('.mobile-nav-item, .mobile-nav-divider, .mobile-extra-link');
    gsap.killTweensOf([drawer, ...items]);

    if (mobileMenuOpen) {
      if (prefersReducedMotion) {
        gsap.set(drawer, { xPercent: 0, opacity: 1, visibility: 'visible', pointerEvents: 'auto' });
        gsap.set(items, { opacity: 1, x: 0 });
      } else {
        gsap.set(drawer, { visibility: 'visible', opacity: 1, pointerEvents: 'auto' });
        gsap.fromTo(
          drawer,
          { xPercent: -100 },
          { xPercent: 0, duration: 0.38, ease: 'power3.out', force3D: true }
        );
        gsap.fromTo(
          items,
          { opacity: 0, x: -12 },
          {
            opacity: 1,
            x: 0,
            duration: 0.34,
            stagger: 0.04,
            delay: 0.08,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
          }
        );
      }
    } else if (prefersReducedMotion) {
      gsap.set(drawer, { xPercent: -100, visibility: 'hidden', pointerEvents: 'none' });
    } else {
      gsap.to(drawer, {
        xPercent: -100,
        duration: 0.28,
        ease: 'power2.inOut',
        force3D: true,
        onComplete: () => {
          gsap.set(drawer, { visibility: 'hidden', pointerEvents: 'none' });
        },
      });
    }
  }, [mobileMenuOpen]);

  // Restore transparent navbar on touch tap outside header (mobile equivalent of mouseleave)
  useEffect(() => {
    if (!navHovered) return;
    const handleOutsidePointer = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        clearTimeout(closeTimeout.current);
        setHoveredNav(null);
        setNavHovered(false);
        setMenuOpen(false);
        setActiveMenu(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointer, { passive: true });
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [navHovered]);

  return (
    <header
      ref={headerRef}
      className={`navbar ${isLoaded ? 'visible' : ''} ${isWhiteState ? 'nav-white' : ''
        } ${menuOpen ? 'menu-open' : ''} ${scrolled ? 'scrolled' : ''} ${mobileMenuOpen ? 'mobile-menu-active' : ''
        }`}
      onMouseEnter={handleHeaderEnter}
      onMouseLeave={handleHeaderLeave}
    >
      <div className="nav-container">
        {/* Left Side */}
        <div className="nav-left">
          <button
            type="button"
            className={`mobile-menu-toggle ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>

          {/* Standalone Search Icon Button (mobile 2-1-2 left slot & compact viewports <= 960px) */}
          <button
            type="button"
            className="nav-btn-icon nav-search-compact-btn"
            aria-label="Search"
            onClick={handleCompactSearchClick}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          {/* Desktop Navigation */}
          <nav className="nav-desktop-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeMenu === item.id ||
                (item.id === 'kids' && hoveredNav === 'kids');
              return (
                <a
                  key={item.id}
                  href="#"
                  className={`nav-item${isActive ? ' active' : ''}`}
                  aria-expanded={
                    item.hasMenu ? activeMenu === item.id && menuOpen : undefined
                  }
                  onMouseEnter={() => openMegaMenu(item.id)}
                  onFocus={() => openMegaMenu(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.hasMenu) {
                      openMegaMenu(item.id);
                    }
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Center Logo: ONE8 symbol stacked over lowercase wordmark */}
        <div className="nav-center">
          <a
            href="#"
            className="logo-link nav-brand-stack"
            onClick={(e) => e.preventDefault()}
            aria-label="ONE8 Home"
          >
            <img
              src="/assets/logo/one18.png"
              alt=""
              className="nav-logo"
              loading="eager"
              decoding="async"
              aria-hidden="true"
            />
            <span className="nav-logo-wordmark">one8</span>
          </a>
        </div>

        {/* Right Side Actions: Search → Wishlist → Lightning User → Shopping Bag */}
        <div className="nav-right">
          {/* Transparent Search Box with GSAP Infinite Typing Placeholder */}
          <div
            className="nav-search-box"
            role="search"
            onClick={handleSearchBoxClick}
          >
            <svg
              className="nav-search-icon"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>

            <div className="nav-search-field">
              <input
                ref={searchInputRef}
                type="text"
                className="nav-search-input"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val) typingTimelineRef.current?.pause();
                }}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
                aria-label="Search for products"
              />
              <span
                className={`nav-search-placeholder${searchQuery || searchFocused ? ' is-hidden' : ''
                  }`}
                aria-hidden="true"
              >
                Search for&nbsp;
                <span ref={typedKeywordRef} className="nav-search-keyword" />
              </span>
            </div>
          </div>

          {/* Standalone Outline Wishlist Icon */}
          <button type="button" className="nav-btn-icon nav-action-wishlist-btn" aria-label="Wishlist">
            <svg
              width="29"
              height="29"
              viewBox="1 2 22 20.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>

          {/* Standalone Lightning User Icon (desktop only; moved into drawer on mobile) */}
          <button type="button" className="nav-btn-icon nav-action-user-btn" aria-label="Account">
            <img
              src={
                isWhiteState
                  ? '/assets/logo/Lightning User Icon dark.png'
                  : '/assets/logo/Lightning User Icon.png'
              }
              alt=""
              className="nav-action-img nav-action-user"
              loading="eager"
              decoding="async"
              draggable={false}
              aria-hidden="true"
            />
          </button>

          {/* Standalone Outline Shopping Bag Icon */}
          <button type="button" className="nav-btn-icon" aria-label="Cart">
            <img
              src="/assets/logo/one8-shopping-bag.svg"
              alt=""
              className="nav-action-img nav-action-bag"
              loading="eager"
              decoding="async"
              draggable={false}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      <div
        className={`mobile-nav-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Charcoal Glassmorphic Sidebar */}
      <div
        ref={drawerRef}
        id="mobile-navigation"
        className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-drawer-header">
          <div className="mobile-drawer-brand">
            <img
              src="/assets/logo/one18.png"
              alt=""
              className="mobile-drawer-logo"
              loading="eager"
              decoding="async"
              aria-hidden="true"
            />
            <span className="mobile-drawer-wordmark">one8</span>
          </div>
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <svg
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mobile-nav-content">
          <nav className="mobile-nav-list" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href="#"
                className="mobile-nav-item"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                }}
              >
                <span>{item.label}</span>
                {item.hasMenu && (
                  <svg
                    className="mobile-nav-chevron"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                )}
              </a>
            ))}
          </nav>

          <div className="mobile-nav-divider"></div>

          <div className="mobile-nav-extra">
            <a
              href="#"
              className="mobile-extra-link mobile-account-link"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
              }}
            >
              <img
                src="/assets/logo/Lightning User Icon.png"
                alt=""
                className="mobile-account-icon"
                loading="eager"
                decoding="async"
                draggable={false}
                aria-hidden="true"
              />
              <span>My Account</span>
            </a>
            {[
              'Wishlist',
              'Return & Exchange Portal',
            ].map((label) => (
              <a
                key={label}
                href="#"
                className="mobile-extra-link"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                }}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Mega Menu (Featured, Women, Men only — Kids has no mega menu) */}
      <MegaMenu
        activeMenu={activeMenu}
        isOpen={menuOpen}
        onMouseEnter={handleHeaderEnter}
        onMouseLeave={handleHeaderLeave}
      />

      {/* Interactive Search Overlay */}
      <SearchOverlay
        isOpen={searchOverlayOpen}
        onClose={handleCloseSearchOverlay}
        returnFocusRef={returnFocusRef}
      />
    </header>
  );
}

export default memo(Navbar);
