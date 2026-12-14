import React, { memo, useCallback, useState } from 'react';

/**
 * Footer Component for ONE8.
 * Renders the full-width ONE8 footer visual (public/assets/banner/one-8 footer.png)
 * preserving its exact aspect ratio, paired with a manually coded React + Tailwind CSS
 * newsletter section positioned inside the reserved blank right-side area on desktop/tablet
 * and stacked cleanly below on mobile.
 */
function Footer() {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState({ type: null, message: '' });

  const handleSubmit = useCallback(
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
          message: 'Please enter a valid email address.',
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
    <>
      <div className="footer-top-spacer" aria-hidden="true" />
      <footer className="relative w-full bg-[#080706] text-white overflow-hidden z-10" aria-label="ONE8 Footer">
        <div className="relative w-full">
          <img
            src="/assets/banner/one-8 footer.png"
            alt="ONE8 Footer"
            className="w-full h-auto block select-none"
            loading="lazy"
            decoding="async"
            draggable={false}
          />

          {/* Newsletter positioned inside the reserved blank right-side area on md+ and stacked on mobile */}
          <div className="bg-[#080706] px-5 py-6 border-t border-white/10 md:border-t-0 md:bg-transparent md:p-0 md:absolute md:left-[73.2%] md:right-[4.2%] md:top-[16.5%] z-10">
            <h3 className="font-['Outfit',sans-serif] text-[17px] md:text-[clamp(13px,1.25vw,19px)] font-semibold tracking-tight text-white mb-2 md:mb-[0.65vw]">
              Stay in the Loop
            </h3>

            <p className="font-['Inter',sans-serif] text-[13.5px] md:text-[clamp(10.5px,0.92vw,14px)] leading-[1.55] text-white/75 mb-4 md:mb-[1.2vw] max-w-[340px]">
              Get updates on new drops, exclusive releases and more.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex items-stretch w-full max-w-[360px] h-[44px] md:h-[clamp(34px,3.1vw,46px)] rounded-[10px] border border-white/20 bg-white/[0.03] overflow-hidden transition-all duration-300 focus-within:border-[#ede2d2] focus-within:ring-1 focus-within:ring-[#ede2d2]/30"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (feedback.type) setFeedback({ type: null, message: '' });
                }}
                placeholder="Enter your email"
                autoComplete="email"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none px-3.5 md:px-4 font-['Inter',sans-serif] text-[13px] md:text-[clamp(10.5px,0.9vw,13.5px)] text-white placeholder:text-white/50"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="group w-[44px] md:w-[clamp(36px,3.3vw,48px)] shrink-0 bg-[#ede2d2] hover:bg-white text-[#080706] flex items-center justify-center cursor-pointer transition-colors duration-250 active:scale-95"
              >
                <svg
                  className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-0.5"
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
              </button>
            </form>

            {feedback.message && (
              <p
                role="status"
                className={`mt-2.5 font-['Inter',sans-serif] text-[12px] md:text-[clamp(10px,0.8vw,12px)] leading-snug ${
                  feedback.type === 'error' ? 'text-[#f29d8b]' : 'text-[#ede2d2]'
                }`}
              >
                {feedback.message}
              </p>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}

export default memo(Footer);
