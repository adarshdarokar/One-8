import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import MegaMenu from './MegaMenu.jsx';

const NAV_MENUS = ['featured', 'women', 'men', 'calendar'];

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

  const closeTimeout = useRef(null);
  const scrollFrame = useRef(null);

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

          <button className="nav-btn-icon" aria-label="Search">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span className="nav-icon-text">Search</span>
          </button>

          <button className="nav-btn-icon" aria-label="Wishlist">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span className="nav-icon-text">Wishlist</span>
          </button>

          <button className="nav-btn-icon" aria-label="Cart">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span className="nav-icon-text">Cart</span>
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
