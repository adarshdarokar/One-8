import React, { useEffect, useRef, memo } from 'react';

/**
 * HeroBackground Component for ONE8.
 * Renders responsive hero image and video slides with per-slide framing,
 * safe autoplay/pause lifecycle (offscreen + tab visibility), and poster fallback.
 */
function HeroBackground({ isLoaded, currentSlide, isPaused = false }) {
  const videoRef = useRef(null);
  const vkVideoRef = useRef(null);
  const containerRef = useRef(null);
  const isInViewRef = useRef(true);
  const currentSlideRef = useRef(currentSlide);
  const isLoadedRef = useRef(isLoaded);
  const isPausedRef = useRef(isPaused);
  const videoSrc = window.preloadedVideoUrl || '/assets/video/One8.mp4';

  currentSlideRef.current = currentSlide;
  isLoadedRef.current = isLoaded;
  isPausedRef.current = isPaused;

  // Single persistent IntersectionObserver + visibilitychange listener (no teardown per slide)
  useEffect(() => {
    const video = videoRef.current;
    const vkVideo = vkVideoRef.current;
    const container = containerRef.current;
    if (!container) return;

    const syncVideo = (el, active) => {
      if (!el) return;
      if (active) {
        if (el.paused) el.play().catch(() => {});
      } else if (!el.paused) {
        el.pause();
      }
    };

    const syncPlayback = () => {
      const canPlay = isLoadedRef.current && isInViewRef.current && !document.hidden && !isPausedRef.current;
      syncVideo(video, canPlay && currentSlideRef.current === 1);
      syncVideo(vkVideo, canPlay && currentSlideRef.current === 2);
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
      if (video && !video.paused) video.pause();
      if (vkVideo && !vkVideo.paused) vkVideo.pause();
    };
  }, []);

  // Synchronize playback & avoid expensive seeks on active video slides
  useEffect(() => {
    const syncSlideVideo = (el, isActive) => {
      if (!el) return;
      if (isActive && isLoaded && isInViewRef.current && !document.hidden && !isPaused) {
        if (el.ended || el.currentTime > 0.5) {
          try { el.currentTime = 0; } catch {}
        }
        if (el.paused) el.play().catch(() => {});
      } else if (!el.paused) {
        el.pause();
      }
    };

    syncSlideVideo(videoRef.current, currentSlide === 1);
    syncSlideVideo(vkVideoRef.current, currentSlide === 2);
  }, [currentSlide, isLoaded, isPaused]);

  // Preload upcoming slide video buffer just ahead of transition
  useEffect(() => {
    if (!isLoaded) return;
    if (currentSlide === 0 && videoRef.current && videoRef.current.readyState < 2) {
      videoRef.current.preload = 'auto';
    } else if (currentSlide === 1 && vkVideoRef.current && vkVideoRef.current.readyState < 2) {
      vkVideoRef.current.preload = 'auto';
    }
  }, [isLoaded, currentSlide]);

  return (
    <div ref={containerRef} className="hero-media-root absolute inset-0 w-full h-full z-1 overflow-hidden bg-black">
      {/* Slide 1: Sonic Leap Product Banner (sonic.png) */}
      <div
        className={`hero-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
          currentSlide === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'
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
          currentSlide === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={currentSlide !== 1}
      >
        <video
          ref={videoRef}
          className="hero-media-img hero-media-slide-1"
          loop
          muted
          playsInline
          preload="metadata"
          poster="/assets/Hero-Images/shoe-2.jpg"
          src={videoSrc}
        />
      </div>

      {/* Slide 3: Landscape video (vk-me-desktop.mp4) */}
      <div
        className={`hero-slide-layer absolute inset-0 transition-opacity duration-700 ease-in-out ${
          currentSlide === 2 ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={currentSlide !== 2}
      >
        <video
          ref={vkVideoRef}
          className="hero-media-img hero-media-slide-2"
          loop
          muted
          playsInline
          preload="metadata"
          src="/assets/Hero-Images/vk-me-desktop.mp4"
        />
      </div>

      {/* Uniform Dark Scrim for Navbar & Pagination Legibility (softened on Sonic Leap slide) */}
      <div
        className={`absolute inset-0 z-20 pointer-events-none bg-black/25 transition-opacity duration-700 ${
          currentSlide === 0 ? 'opacity-20' : 'opacity-100'
        }`}
      ></div>
    </div>
  );
}

export default memo(HeroBackground);
