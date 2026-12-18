'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

/**
 * Global scroll-driven effects driven by data attributes:
 *  - [data-px="0.6"]      → parallax Y drift scrubbed to scroll
 *  - [data-scroll-x="120"]→ horizontal drift scrubbed to scroll (ghost typography)
 *  - [data-skew]          → skew follows scroll velocity, springs back to 0
 */
export default function ScrollFx() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-px]').forEach((el) => {
        const amt = parseFloat(el.dataset.px || '0.5') * 120;
        gsap.fromTo(el, { y: amt }, {
          y: -amt, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-scroll-x]').forEach((el) => {
        const amt = parseFloat(el.dataset.scrollX || '100');
        gsap.fromTo(el, { x: -amt }, {
          x: amt, ease: 'none',
          scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom-=10%', end: 'bottom top+=10%', scrub: true },
        });
      });

      const skewEls = gsap.utils.toArray<HTMLElement>('[data-skew]');
      if (skewEls.length) {
        const setters = skewEls.map((el) => gsap.quickTo(el, 'skewY', { duration: 0.35, ease: 'power3' }));
        let reset: ReturnType<typeof setTimeout>;
        ScrollTrigger.create({
          start: 0, end: 'max',
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-9, 9, self.getVelocity() / -280);
            setters.forEach((s) => s(v));
            clearTimeout(reset);
            reset = setTimeout(() => setters.forEach((s) => s(0)), 140);
          },
        });
      }
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => { window.removeEventListener('load', onLoad); ctx.revert(); };
  }, []);

  return null;
}
