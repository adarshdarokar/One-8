import React, { useEffect, useRef, memo } from 'react';

/**
 * HeroBackground Component for ONE8.
 * Renders the background media container for the Hero section.
 * Contains image slides (high-resolution product shots) and a video slide (action sequence).
 * Controls video play/pause events dynamically to avoid CPU consumption when the video slide is hidden.
 * Memoized to prevent re-renders when parent states change but active slide parameters remain identical.
 *
 * @param {Object} props
 * @param {boolean} props.isLoaded - Specifies if site-wide preloading is complete
 * @param {number} props.currentSlide - Current active slide index (0, 1, 2)
 */
function HeroBackground({ isLoaded, currentSlide }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const isInViewRef = useRef(true);
  // Fetch from global preloaded video stream URL if present; fallback to path
  const videoSrc = window.preloadedVideoUrl || '/assets/video/One8.mp4';

  // Pause video when scrolled offscreen or when browser tab becomes inactive
  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const syncPlayback = () => {
      if (currentSlide === 1 && isInViewRef.current && !document.hidden) {
        video.play().catch(() => {});
      } else {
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

    const handleVisibility = () => syncPlayback();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [currentSlide]);

  // Synchronize video playback states with slider transitions to conserve system resources
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (currentSlide === 1 && isInViewRef.current && !document.hidden) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [currentSlide]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full z-1 overflow-hidden bg-black">
      {/* Slide 1: Image (shoe-2.jpg) - Focused on specific crop offset */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
        currentSlide === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        <img 
          src="/assets/Hero-Images/shoe-2.jpg" 
          className="w-full h-full object-cover" 
          style={{ objectPosition: '72% 15%' }} 
          alt="Chrome-Fusion Core"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      {/* Slide 2: Video (One8.mp4) - Looped, muted, and playsinline for premium web design standard */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
        currentSlide === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        <video 
          ref={videoRef} 
          className="w-full h-full object-cover" 
          loop 
          muted 
          playsInline 
          preload="metadata"
          src={videoSrc}
        />
      </div>

      {/* Slide 3: Image (shoe.webp) */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
        currentSlide === 2 ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        <img 
          src="/assets/Hero-Images/shoe.webp" 
          className="w-full h-full object-cover" 
          style={{ objectPosition: 'center 30%' }} 
          alt="Nitro-Run Silencer"
          decoding="async"
          loading="lazy"
        />
      </div>

      {/* Uniform 30% Dark Overlay (Ensures high readability of overlay header fonts and pagination dots) */}
      <div className="absolute inset-0 bg-black/30 z-20 pointer-events-none"></div>
    </div>
  );
}

export default memo(HeroBackground);

