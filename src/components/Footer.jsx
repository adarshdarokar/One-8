import React, { memo, useCallback, useRef, useState } from 'react';
import { useScrollReveal } from '../utils/scrollReveal.js';

const SHOP_LINKS = [
  { label: 'Men', target: '.collection-banner--men' },
  { label: 'Women', target: '.collection-banner--women' },
  { label: 'Footwear', target: '#cricket-heading' },
  { label: 'Accessories', target: '#elevate-heading' },
  { label: 'New Arrivals', target: '.collection-section' },
];

const ABOUT_LINKS = [
  { label: 'Our Story', target: '.vk-banner-section' },
  { label: 'With VK', target: '.wardrobe-section' },
  { label: 'Campaigns', target: '.campaign-section' },
  { label: 'Sustainability', target: '#elevate-heading' },
];

const HELP_LINKS = [
  { label: 'Track Order', target: '#cricket-heading' },
  { label: 'Returns & Exchange', target: '.wardrobe-section' },
  { label: 'FAQs', target: '#elevate-heading' },
  { label: 'Contact Us', target: '#footer-newsletter' },
];

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/one8world/',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@one8world',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com/one8world',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/one8world/',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73z" />
      </svg>
    ),
  },
];

const SERVICE_ITEMS = [
  {
    title: 'Free Shipping',
    subtitle: 'Complimentary delivery across India',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Easy Returns',
    subtitle: '14-day hassle-free exchange & returns',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
      </svg>
    ),
  },
  {
    title: 'Secure Payment',
    subtitle: 'Encrypted checkout & trusted gateways',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

const PAYMENT_METHODS = ['UPI', 'VISA', 'MASTERCARD', 'RUPAY', 'NETBANKING'];

/**
 * Footer Component for ONE8.
 * Premium dark luxury footer with monochrome Virat Kohli portrait, brand block,
 * 3-column navigation, validated newsletter input, wave-line backdrop,
 * service strip, payment badges, and legal bar.
 */
function Footer() {
  const footerRef = useRef(null);
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState({ type: null, message: '' });

  useScrollReveal(
    footerRef,
    ['.footer-brand-col', '.footer-links-col', '.footer-newsletter-col'],
    { y: 20, duration: 0.72, stagger: 0.08, start: 'top 90%' }
  );

  const handleNavClick = useCallback((e, selector) => {
    e.preventDefault();
    const targetEl = document.querySelector(selector);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNewsletterSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = email.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!trimmed) {
        setFeedback({
          type: 'error',
          message: 'Please enter your email address.',
        });
        return;
      }

      if (!emailRegex.test(trimmed)) {
        setFeedback({
          type: 'error',
          message: 'Please enter a valid email address (e.g. name@domain.com).',
        });
        return;
      }

      setFeedback({
        type: 'info',
        message: 'Email format verified. Newsletter backend is not connected in this preview.',
      });
    },
    [email]
  );

  return (
    <footer ref={footerRef} className="site-footer" aria-label="ONE8 Footer">
      {/* Subtle flowing wave-line decoration behind upper footer */}
      <svg
        className="footer-wave-bg"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,190 C260,120 440,245 740,175 C1040,105 1220,230 1440,155"
          fill="none"
          stroke="rgba(222, 206, 184, 0.14)"
          strokeWidth="1.2"
        />
        <path
          d="M0,210 C300,145 500,255 790,190 C1060,130 1250,238 1440,176"
          fill="none"
          stroke="rgba(222, 206, 184, 0.09)"
          strokeWidth="1"
        />
        <path
          d="M0,228 C340,170 550,258 840,206 C1100,156 1280,244 1440,198"
          fill="none"
          stroke="rgba(222, 206, 184, 0.06)"
          strokeWidth="0.9"
        />
      </svg>

      <div className="footer-inner">
        {/* Upper Footer Grid */}
        <div className="footer-top-grid">
          {/* Left: Monochrome VK Portrait + ONE8 Logo + Tagline + Socials */}
          <div className="footer-brand-col">
            <div className="footer-brand-header">
              <div className="footer-portrait-wrap">
                <img
                  src="/assets/banner/virat-banner.png"
                  alt="Virat Kohli"
                  className="footer-portrait-img"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>

              <div className="footer-logo-wrap">
                <img
                  src="/assets/logo/one18.png"
                  alt="ONE8"
                  className="footer-logo-img"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>

            <p className="footer-tagline">
              A lifestyle brand by Virat Kohli, for the modern, active individual.
            </p>

            <div className="footer-socials" aria-label="ONE8 Social Media">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label={`ONE8 on ${item.name}`}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Middle: 3 Navigation Columns */}
          <div className="footer-links-col">
            <div className="footer-nav-group">
              <h3 className="footer-col-heading">Shop</h3>
              <ul className="footer-nav-list">
                {SHOP_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.target}
                      className="footer-nav-link"
                      onClick={(e) => handleNavClick(e, link.target)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-nav-group">
              <h3 className="footer-col-heading">About</h3>
              <ul className="footer-nav-list">
                {ABOUT_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.target}
                      className="footer-nav-link"
                      onClick={(e) => handleNavClick(e, link.target)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-nav-group">
              <h3 className="footer-col-heading">Help</h3>
              <ul className="footer-nav-list">
                {HELP_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.target}
                      className="footer-nav-link"
                      onClick={(e) => handleNavClick(e, link.target)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Newsletter */}
          <div id="footer-newsletter" className="footer-newsletter-col">
            <h3 className="footer-newsletter-heading">Stay in the Loop</h3>
            <p className="footer-newsletter-desc">
              Get updates on new drops, exclusive releases and more.
            </p>

            <form
              className="footer-newsletter-form"
              onSubmit={handleNewsletterSubmit}
              noValidate
            >
              <label htmlFor="footer-email-input" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (feedback.type) setFeedback({ type: null, message: '' });
                }}
                placeholder="Enter your email"
                className="footer-email-input"
                autoComplete="email"
              />
              <button
                type="submit"
                className="footer-submit-btn"
                aria-label="Subscribe to newsletter"
              >
                <svg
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
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </form>

            {feedback.message && (
              <p
                role="status"
                className={`footer-newsletter-feedback ${
                  feedback.type === 'error' ? 'is-error' : 'is-info'
                }`}
              >
                {feedback.message}
              </p>
            )}
          </div>
        </div>

        {/* Service Strip */}
        <div className="footer-service-strip" aria-label="Service Guarantees">
          {SERVICE_ITEMS.map((item) => (
            <div key={item.title} className="footer-service-item">
              <span className="footer-service-icon">{item.icon}</span>
              <div className="footer-service-copy">
                <span className="footer-service-title">{item.title}</span>
                <span className="footer-service-subtitle">{item.subtitle}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Legal & Payment Bar */}
        <div className="footer-bottom-bar">
          <p className="footer-copyright">© 2026 One8. All rights reserved.</p>

          <div className="footer-payments" aria-label="Accepted Payment Methods">
            {PAYMENT_METHODS.map((method) => (
              <span key={method} className="footer-payment-pill">
                {method}
              </span>
            ))}
          </div>

          <nav className="footer-legal-links" aria-label="Legal">
            <a href="#privacy-policy" className="footer-legal-link" onClick={(e) => e.preventDefault()}>
              Privacy Policy
            </a>
            <span className="footer-legal-sep" aria-hidden="true">|</span>
            <a href="#terms-of-use" className="footer-legal-link" onClick={(e) => e.preventDefault()}>
              Terms of Use
            </a>
            <span className="footer-legal-sep" aria-hidden="true">|</span>
            <a href="#shipping-policy" className="footer-legal-link" onClick={(e) => e.preventDefault()}>
              Shipping Policy
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
