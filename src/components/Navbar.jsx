import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { gsap } from 'gsap';
import MegaMenu from './MegaMenu.jsx';

const NAV_MENUS = ['featured', 'women', 'men', 'calendar'];
const SEARCH_KEYWORDS = [
  'Caps',
  'Cricket',
  'Jackets',
  'Running Shoes',
  'Sneakers',
  'Cricket Shoes',
  'T-Shirts',
];

const getMenuLabel = (menu) => {
  switch (menu) {
    case 'featured': return 'Featured';
    case 'women': return 'Women';
    case 'men': return 'Men';
    case 'calendar': return 'Release Calendar';
    default: return menu;
  }
};

function Navbar({ isLoaded }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const closeTimeout = useRef(null);
  const scrollFrame = useRef(null);
  const searchInputRef = useRef(null);
  const typedKeywordRef = useRef(null);
  const typingTimelineRef = useRef(null);

  const openMegaMenu = useCallback((menuType) => {
    if (window.innerWidth <= 768) return;

    clearTimeout(closeTimeout.current);

    setActiveMenu(menuType);
    setMenuOpen(true);

  }, []);

  const requestMenuClose = useCallback(() => {
    clearTimeout(closeTimeout.current);

    closeTimeout.current = setTimeout(() => {
      setMenuOpen(false);
      setActiveMenu(null);
    }, 150);

  }, []);

  const cancelMenuClose = useCallback(() => {
    clearTimeout(closeTimeout.current);
  }, []);

  // Optimized scroll handling
  useEffect(() => {
    const handleScroll = () => {
      if (scrollFrame.current !== null) return;

      scrollFrame.current = requestAnimationFrame(() => {
        const isScrolled = window.scrollY > 50;

        setScrolled((prev) =>
          prev === isScrolled ? prev : isScrolled
        );

        scrollFrame.current = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Set initial scroll state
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
        // Type forward letter by letter
        tl.to(state, {
          len: word.length,
          duration: Math.max(0.45, word.length * 0.085),
          ease: 'none',
          onUpdate: () => {
            keywordEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        // Hold briefly after finishing the word
        tl.to({}, { duration: 1.15 });
        // Delete backward letter by letter
        tl.to(state, {
          len: 0,
          duration: Math.max(0.28, word.length * 0.045),
          ease: 'none',
          onUpdate: () => {
            keywordEl.textContent = word.slice(0, Math.round(state.len));
          },
        });
        // Brief pause before next keyword
        tl.to({}, { duration: 0.25 });
      });
    });

    return () => {
      typingTimelineRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleSearchBoxClick = useCallback(() => {
    typingTimelineRef.current?.pause();
    searchInputRef.current?.focus();
  }, []);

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

  return (
    <header
      className={`navbar ${isLoaded ? 'visible' : ''} ${menuOpen ? 'menu-open' : ''} ${scrolled ? 'scrolled' : ''} ${mobileMenuOpen ? 'mobile-menu-active' : ''}`}
      onMouseLeave={requestMenuClose}
      onMouseEnter={cancelMenuClose}
    >
      <div className="nav-container">

        {/* Left Side */}
        <div className="nav-left">

          <button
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

          {/* Desktop Navigation */}
          <div className="nav-desktop-links">
            {NAV_MENUS.map((menu) => (
              <a
                key={menu}
                href="#"
                className={`nav-item ${activeMenu === menu ? 'active' : ''}`}
                aria-expanded={activeMenu === menu && menuOpen}
                onMouseEnter={() => openMegaMenu(menu)}
                onClick={(e) => {
                  e.preventDefault();
                  openMegaMenu(menu);
                }}
              >
                {getMenuLabel(menu)}
              </a>
            ))}
          </div>

        </div>

        {/* Center Logo */}
        <div className="nav-center">
          <a
            href="#"
            className="logo-link"
            onClick={(e) => e.preventDefault()}
          >
            <img
              src="/assets/logo/one18.png"
              alt="ONE8 Logo"
              className="nav-logo"
              loading="eager"
              decoding="async"
            />
          </a>
        </div>

        {/* Right Side Actions */}
        <div className="nav-right">

          {/* Transparent Search Box with GSAP Infinite Typing Placeholder */}
          <div
            className="nav-search-box"
            role="search"
            onClick={handleSearchBoxClick}
          >
            <svg
              className="nav-search-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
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
                className={`nav-search-placeholder${
                  searchQuery || searchFocused ? ' is-hidden' : ''
                }`}
                aria-hidden="true"
              >
                Search for&nbsp;
                <span ref={typedKeywordRef} className="nav-search-keyword" />
              </span>
            </div>
          </div>

          {/* Standalone Search Icon Button (shown on compact viewports <= 960px) */}
          <button
            type="button"
            className="nav-btn-icon nav-search-compact-btn"
            aria-label="Search"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          {/* Standalone Outline Wishlist Icon */}
          <button type="button" className="nav-btn-icon" aria-label="Wishlist">
            <svg
              width="29"
              height="29"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>

          {/* Standalone Outline Lightning User Icon */}
          <button type="button" className="nav-btn-icon" aria-label="Account">
            <img
              src="/assets/logo/Lightning User Icon.png"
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

      {/* Mobile Drawer */}
      <div
        id="mobile-navigation"
        className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-nav-content">

          <nav className="mobile-nav-list">
            {NAV_MENUS.map((menu) => (
              <a
                key={menu}
                href="#"
                className="mobile-nav-item"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                }}
              >
                {getMenuLabel(menu)}
              </a>
            ))}
          </nav>

          <div className="mobile-nav-divider"></div>

          <div className="mobile-nav-extra">
            {[
              'About us',
              'My account',
              'Contact us',
              'Return & Exchange Portal'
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

      {/* Mega Menu */}
      <MegaMenu
        activeMenu={activeMenu}
        isOpen={menuOpen}
        onMouseEnter={cancelMenuClose}
        onMouseLeave={requestMenuClose}
      />

    </header>

  );
}

export default memo(Navbar);
