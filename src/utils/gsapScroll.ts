import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isPluginRegistered = false;
if (typeof window !== 'undefined' && !isPluginRegistered) {
  gsap.registerPlugin(ScrollTrigger);
  isPluginRegistered = true;
}

/**
 * Attaches clean, responsive GSAP ScrollTrigger choreography to a container ref.
 * - Uses gpu-composited transform + opacity only.
 * - Desktop (>= 1024px) enables subtle parallax on [data-parallax-orb] + staggered grid telemetry.
 * - Mobile (< 1024px) omits heavy parallax and uses fast, lightweight entrances.
 * - Honors OS/app reduced-motion preferences and cleans up all triggers on unmount.
 */
export function useScrollChoreography(
  containerRef: RefObject<HTMLElement | null>,
  reduceMotion: boolean = false
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof window === 'undefined') return;

    const prefersReduced =
      reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Desktop: full choreography + subtle parallax on decorative radial glow orbs
      mm.add('(min-width: 1024px)', () => {
        const orbs = gsap.utils.toArray<HTMLElement>('[data-parallax-orb]', root);
        orbs.forEach((orb, index) => {
          const direction = index % 2 === 0 ? -24 : 20;
          gsap.fromTo(
            orb,
            { y: 0 },
            {
              y: direction,
              ease: 'none',
              scrollTrigger: {
                trigger: orb.parentElement || orb,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            }
          );
        });

        const sections = gsap.utils.toArray<HTMLElement>('[data-scroll-section]', root);
        sections.forEach((section) => {
          gsap.fromTo(
            section,
            { opacity: 0.78, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.62,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: section,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });

        const grids = gsap.utils.toArray<HTMLElement>('[data-scroll-grid]', root);
        grids.forEach((grid) => {
          const items = gsap.utils.toArray<HTMLElement>('[data-scroll-item]', grid);
          if (!items.length) return;
          gsap.fromTo(
            items,
            { opacity: 0.72, y: 14, scale: 0.985 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.48,
              stagger: 0.045,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: grid,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      });

      // Tablet & Mobile: lightweight fade-lift without heavy parallax or multi-node stagger delay
      mm.add('(max-width: 1023px)', () => {
        const sections = gsap.utils.toArray<HTMLElement>('[data-scroll-section]', root);
        sections.forEach((section) => {
          gsap.fromTo(
            section,
            { opacity: 0.88, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.38,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: section,
                start: 'top 92%',
                once: true,
              },
            }
          );
        });
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [containerRef, reduceMotion]);
}
