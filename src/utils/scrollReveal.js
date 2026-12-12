import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared GSAP ScrollTrigger reveal hook for ONE8 sections.
 * Uses gsap.context() and gsap.matchMedia() for automatic cleanup,
 * mobile-tuned distances, and prefers-reduced-motion compliance.
 *
 * @param {React.RefObject<HTMLElement>} scopeRef - Section container ref
 * @param {string|string[]} targets - CSS selector(s) within scopeRef to reveal
 * @param {Object} [options]
 * @param {number} [options.y=24] - Vertical travel distance on desktop
 * @param {number} [options.duration=0.72] - Tween duration in seconds
 * @param {number} [options.stagger=0.08] - Stagger between matched elements
 * @param {string} [options.start='top 88%'] - ScrollTrigger start position
 */
export function useScrollReveal(scopeRef, targets, options = {}) {
  const {
    y = 24,
    duration = 0.72,
    stagger = 0.08,
    start = 'top 88%',
  } = options;

  const selectorKey = Array.isArray(targets) ? targets.join(',') : targets;

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || !selectorKey) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 769px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 768px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const { isMobile } = context.conditions;
        const elements = scope.querySelectorAll(selectorKey);
        if (!elements.length) return;

        gsap.fromTo(
          elements,
          {
            opacity: 0,
            y: isMobile ? Math.min(y, 14) : y,
            willChange: 'transform, opacity',
          },
          {
            opacity: 1,
            y: 0,
            duration: isMobile ? Math.min(duration, 0.55) : duration,
            stagger: isMobile ? Math.min(stagger, 0.05) : stagger,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity,willChange',
            scrollTrigger: {
              trigger: scope,
              start: isMobile ? 'top 92%' : start,
              once: true,
            },
          }
        );
      },
      scope
    );

    return () => mm.revert();
  }, [scopeRef, selectorKey, y, duration, stagger, start]);
}
