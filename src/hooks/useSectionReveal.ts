import { useLayoutEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSectionReveal(
  scopeRef: RefObject<HTMLElement | null>,
  selector = '[data-reveal]'
) {
  useLayoutEffect(() => {
    const scopeEl = scopeRef.current;
    if (!scopeEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(selector, scopeEl);
      targets.forEach((target, index) => {
        gsap.from(target, {
          y: 26,
          opacity: 0,
          duration: 0.78,
          delay: Math.min(index * 0.05, 0.2),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: target,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, scopeEl);

    return () => {
      ctx.revert();
    };
  }, [scopeRef, selector]);
}
