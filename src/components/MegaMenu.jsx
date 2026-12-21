import React, { memo, useState } from 'react';

const FEATURED_SIDEBAR = [
  'Bestsellers',
  'New Arrivals',
  'The 25HOUR',
  'Active Lifestyle',
  'Hybrid Workout',
];

const GENDER_SIDEBAR = [
  { id: 'featured', label: 'Featured', hasArrow: true },
  { id: 'footwear', label: 'Footwear', hasArrow: true },
  { id: 'clothing', label: 'Clothing', hasArrow: true },
  { id: 'accessories', label: 'Accessories', hasArrow: true },
  { id: 'activity', label: 'Activity', hasArrow: true },
  { id: 'bestsellers', label: 'Bestsellers', hasArrow: false },
  { id: 'new-arrivals', label: 'New Arrivals', hasArrow: false },
];

const FEATURED_CARDS = [
  {
    title: 'An Ode to Cricket',
    src: '/assets/FeaturedImages/Cricket.png',
    alt: 'An Ode to Cricket',
  },
  {
    title: 'Active Lifestyle',
    src: '/assets/FeaturedImages/Active Lifestyle.png',
    alt: 'Active Lifestyle',
  },
  {
    title: 'Hybrid Workout',
    src: '/assets/FeaturedImages/Hybird Workout.png',
    alt: 'Hybrid Workout',
  },
];

const WOMEN_CARDS = [
  { title: 'Yoga', src: '/assets/Women/Gym.png', alt: 'Yoga' },
  { title: 'Colour Edit', src: '/assets/Women/Sneakers.png', alt: 'Colour Edit' },
];

const MEN_CARDS = [
  {
    title: 'Seam Collection',
    src: '/assets/Men/Seam collection.png',
    alt: 'Seam Collection',
  },
  { title: 'Active Lifestyle', src: '/assets/Men/gym.png', alt: 'Active Lifestyle' },
  { title: 'Running', src: '/assets/Men/running.png', alt: 'Running' },
];

const FOOTER_LINKS = ['My Account', 'Wishlist', 'Return & Exchange Portal'];

/**
 * MegaMenu Component for ONE8.
 * Replicates the official ONE8 Featured, Women, and Men mega menus with
 * sidebar hierarchy, cyan active arrows, subcategory column, rounded cards,
 * and subtle background ONE8 watermarks.
 */
function MegaMenu({ activeMenu, isOpen, onMouseEnter, onMouseLeave }) {
  const [womenSub, setWomenSub] = useState('featured');
  const [menSub, setMenSub] = useState('featured');

  const isGenderMenu = activeMenu === 'women' || activeMenu === 'men';
  const activeSub = activeMenu === 'women' ? womenSub : menSub;
  const setActiveSub = activeMenu === 'women' ? setWomenSub : setMenSub;
  const activeCards = activeMenu === 'women' ? WOMEN_CARDS : MEN_CARDS;

  return (
    <div
      id="mega-menu"
      className={`mega-menu-container ${isOpen ? 'open' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-hidden={!isOpen}
    >
      <div className="mega-menu-content">
        {/* LEFT SIDEBAR */}
        <aside className="mega-menu-sidebar">
          <div className="sidebar-nav">
            {activeMenu === 'featured' && (
              <ul className="sidebar-menu-list">
                {FEATURED_SIDEBAR.map((label) => (
                  <li key={label}>
                    <a
                      href="#"
                      className="sidebar-menu-link"
                      onClick={(e) => e.preventDefault()}
                    >
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {isGenderMenu && (
              <ul className="sidebar-menu-list">
                {GENDER_SIDEBAR.map((item) => {
                  const isActive = activeSub === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`sidebar-menu-link${isActive ? ' is-active' : ''}`}
                        onMouseEnter={() => setActiveSub(item.id)}
                        onClick={() => setActiveSub(item.id)}
                      >
                        <span>{item.label}</span>
                        {item.hasArrow && (
                          <svg
                            className={`sidebar-arrow${isActive ? ' is-active' : ''}`}
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="13 6 19 12 13 18" />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="sidebar-footer">
            {FOOTER_LINKS.map((label) => (
              <a
                key={label}
                href="#"
                className="sidebar-footer-link"
                onClick={(e) => e.preventDefault()}
              >
                {label}
              </a>
            ))}
          </div>

          {/* Subtle sidebar emblem watermark */}
          <img
            src="/assets/logo/one18.png"
            alt=""
            className="sidebar-emblem-watermark"
            aria-hidden="true"
            draggable={false}
          />
        </aside>

        {/* RIGHT CONTENT PANEL */}
        <div className="mega-menu-main">
          {activeMenu === 'featured' && (
            <div className="mega-featured-grid">
              {FEATURED_CARDS.map((card) => (
                <a
                  key={card.title}
                  href="#"
                  className="mega-card"
                  onClick={(e) => e.preventDefault()}
                >
                  <div className="mega-img-wrapper">
                    <img
                      src={card.src}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </div>
                  <h3 className="mega-card-title">{card.title}</h3>
                </a>
              ))}
            </div>
          )}

          {isGenderMenu && (
            <div className="mega-gender-layout">
              <div className="mega-subcol">
                <h4 className="mega-subcol-heading">FEATURED</h4>
                <span className="mega-subcol-eyebrow">BY COLLECTION</span>
                <ul className="mega-subcol-list">
                  <li>
                    <a
                      href="#"
                      className="mega-subcol-link"
                      onClick={(e) => e.preventDefault()}
                    >
                      Seam Collection
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="mega-subcol-link"
                      onClick={(e) => e.preventDefault()}
                    >
                      Active Lifestyle
                    </a>
                  </li>
                </ul>
              </div>

              <div
                className={`mega-gender-cards${
                  activeMenu === 'women' ? ' is-women' : ' is-men'
                }`}
              >
                {activeCards.map((card) => (
                  <a
                    key={card.title}
                    href="#"
                    className="mega-card"
                    onClick={(e) => e.preventDefault()}
                  >
                    <div className="mega-img-wrapper">
                      <img
                        src={card.src}
                        alt={card.alt}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                    <h3 className="mega-card-title">{card.title}</h3>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Subtle oversized one8 text watermark */}
          <span className="mega-wordmark-watermark" aria-hidden="true">
            one8
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(MegaMenu);
