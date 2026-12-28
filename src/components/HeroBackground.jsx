import React, { useEffect, useRef, memo } from 'react';

/**
 * HeroBackground Component for ONE8.
 * Renders responsive hero image and video slides with per-slide framing,
 * safe autoplay/pause lifecycle (offscreen + tab visibility), and poster fallback.
 */
function HeroBackground({ isLoaded, currentSlide }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const isInViewRef = useRef(true);
  const currentSlideRef = useRef(currentSlide);
  const videoSrc = window.preloadedVideoUrl || '/assets/video/One8.mp4';

  currentSlideRef.current = currentSlide;

  // Single persistent IntersectionObserver + visibilitychange listener (no teardown per slide)
  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const syncPlayback = () => {
      if (currentSlideRef.current === 1 && isInViewRef.current && !document.hidden) {
        if (video.paused) {
          video.play().catch(() => {});
        }
      } else if (!video.paused) {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = Boolean(entries[0]?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      if (!video.paused) video.pause();
    };
  }, []);

  // Synchronize playback & pre-warm only when entering/leaving the video slide
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (currentSlide === 1 && isInViewRef.current && !document.hidden) {
      // Avoid expensive seek right during transition unless near end/stale
      if (video.ended || video.currentTime > 0.5) {
        try { video.currentTime = 0; } catch {}
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [currentSlide]);

  // Preload upcoming slide video buffer once loader finishes (only during Slide 0)
  useEffect(() => {
    const video = videoRef.current;
    if (!isLoaded || !video || currentSlide !== 0) return;
    if (video.readyState < 2) {
      video.preload = 'auto';
    }
  }, [isLoaded, currentSlide]);

  return (
    <div ref={containerRef} className="hero-media-root absolute inset-0 w-full h-full z-1 overflow-hidden bg-black">
      {/* Slide 1: Sonic Leap Product Banner (sonic.png) */}
      <div
        className={`hero-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
          currentSlide === 0 ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-hidden={currentSlide !== 0}
      >
        <img
          src="/assets/Hero-Images/sonic.png"
          className="hero-media-img hero-media-slide-0"
          alt="ONE8 Sonic Leap with Breathable Mesh, Cushioned Collar, Impact Midsole, and SonicGrip"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      {/* Slide 2: Video (One8.mp4) */}
      <div
        className={`hero-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
          currentSlide === 1 ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-hidden={currentSlide !== 1}
      >
        <video
          ref={videoRef}
          className="hero-media-img hero-media-slide-1"
          loop
          muted
          playsInline
          autoPlay
          preload="metadata"
          poster="/assets/Hero-Images/shoe-2.jpg"
          src={videoSrc}
        />
      </div>

      {/* Slide 3: Image (shoe.webp, 1672x941) */}
      <div
        className={`hero-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
          currentSlide === 2 ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-hidden={currentSlide !== 2}
      >
        <img
          src="/assets/Hero-Images/shoe.webp"
          className="hero-media-img hero-media-slide-2"
          alt="Nitro-Run Silencer"
          decoding="async"
          loading={currentSlide >= 1 ? 'eager' : 'lazy'}
        />
      </div>

      {/* Uniform Dark Scrim for Navbar & Pagination Legibility (softened on Sonic Leap slide) */}
      <div
        className={`absolute inset-0 z-20 pointer-events-none transition-opacity duration-700 ${
          currentSlide === 0 ? 'bg-black/5 opacity-100' : 'bg-black/25 opacity-100'
        }`}
      ></div>
    </div>
  );
}

export default memo(HeroBackground);
