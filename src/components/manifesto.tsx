'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '@/lib/i18n';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

/** Pinned statement: words ignite one by one as you scroll through the section. */
export default function Manifesto() {
  const { isFa } = useLang();
  const ref = useRef<HTMLElement>(null);

  const en = ['I', 'build', 'systems', 'that', 'survive', 'success', '—', 'APIs', 'millions', 'depend', 'on,', 'pipelines', 'that', 'never', 'lose', 'a', 'single', 'event.'];
  const fa = ['من', 'سیستم‌هایی', 'می‌سازم', 'که', 'از', 'موفقیت', 'جان', 'سالم', 'به', 'در', 'می‌برند؛', 'APIهایی', 'که', 'میلیون‌ها', 'نفر', 'به', 'آن‌ها', 'وابسته‌اند.'];
  const hotEn = new Set(['survive', 'millions', 'never']);
  const hotFa = new Set(['موفقیت', 'میلیون‌ها']);
  const words = isFa ? fa : en;
  const hot = isFa ? hotFa : hotEn;

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ws = el.querySelectorAll('.mword');
    const tween = gsap.fromTo(ws,
      { opacity: 0.12, y: 26, filter: 'blur(6px)' },
      {
        opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.06, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: '+=130%', pin: true, scrub: 0.6, anticipatePin: 1 },
      });
    const ring = el.querySelector('.m-ring');
    const ringTween = ring ? gsap.to(ring, { rotation: 240, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: '+=130%', scrub: 0.6 } }) : undefined;
    return () => {
      tween.scrollTrigger?.kill(); tween.kill();
      ringTween?.scrollTrigger?.kill(); ringTween?.kill();
      gsap.set(ws, { clearProps: 'all' });
    };
  }, []);

  return (
    <section ref={ref} aria-label={isFa ? 'مانیفستو' : 'Manifesto'} className="relative min-h-[100svh] flex items-center justify-center overflow-hidden py-24">
      <div aria-hidden className="blob w-[520px] h-[520px] bg-accent/16 top-1/4 start-1/4" data-px="0.7" />
      <div aria-hidden className="m-ring absolute -end-24 top-16 h-72 w-72 rounded-full border border-dashed border-accent/30 hidden md:block" />
      <div aria-hidden className="absolute inset-x-0 top-10 text-center font-display font-bold text-[16vw] leading-none outline-text opacity-60 select-none" data-scroll-x="160">
        {isFa ? 'سیستم' : 'SYSTEMS'}
      </div>
      <p className="relative z-10 mx-auto max-w-5xl px-6 text-center font-display font-bold text-[clamp(1.9rem,5.2vw,4.2rem)] leading-[1.25]">
        {words.map((w, i) => (
          <span key={i} className={`mword inline-block me-[0.26em] ${hot.has(w) ? 'text-grad' : ''}`}>{w}</span>
        ))}
      </p>
      <span aria-hidden className="absolute bottom-8 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 font-mono text-[10px] tracking-mega uppercase text-muted">
        {isFa ? 'مانیفستو' : 'Manifesto — 01'}
      </span>
    </section>
  );
}
