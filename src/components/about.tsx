'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '@/lib/i18n';
import { SectionHead, Counter, Reveal } from './ui';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

/** Word-by-word text reveal scrubbed to scroll (pinned on desktop). */
export default function About() {
  const { t, isFa } = useLang();
  const text = isFa ? t('aboutTextFa') : t('aboutText');
  const wrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = textRef.current;
    if (!el || reduced) return;
    const words = el.querySelectorAll<HTMLElement>('.aword');
    const tween = gsap.fromTo(words,
      { opacity: 0.13, y: 10 },
      {
        opacity: 1, y: 0, stagger: 0.08, ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current, start: 'top 72%', end: 'bottom 55%', scrub: true,
        },
      });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); gsap.set(words, { opacity: 1, y: 0 }); };
  }, [text]);

  const stats: [number, string, string][] = [
    [8, '+', isFa ? 'سال تجربه بک‌اند' : 'Years shipping backend'],
    [2, 'M', isFa ? 'رویداد / ثانیه' : 'Events / sec handled'],
    [40, 'k', isFa ? 'تراکنش روزانه' : 'Daily transactions'],
    [120, '+', isFa ? 'API در پروداکشن' : 'APIs in production'],
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-28 md:py-40 overflow-hidden">
      <div aria-hidden className="blob w-[420px] h-[420px] bg-violet2/15 top-10 -end-40" data-px="0.8" />
      <div aria-hidden className="absolute top-6 inset-x-0 text-center font-display font-bold text-[17vw] leading-none outline-text select-none pointer-events-none" data-scroll-x="200" dir="ltr">
        {isFa ? 'درباره' : 'ABOUT'}
      </div>
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div id="about-title"><SectionHead label={t('aboutLabel')} title={t('aboutTitle')} /></div>
        <div ref={wrapRef} className="max-w-4xl">
          <p ref={textRef} className="font-display text-2xl md:text-[2.6rem] leading-[1.35] font-medium" aria-label={text}>
            {text.split(/\s+/).map((w, i) => (
              <span key={i} className="aword inline-block me-[0.28em]">{w}</span>
            ))}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-16 md:mt-24">
          {stats.map(([n, suffix, label], i) => (
            <Reveal key={label} delay={i * 0.08}>
              <div className="glass rounded-3xl p-6 md:p-8 h-full group hover:-translate-y-1 transition-transform duration-500">
                <p className="font-display font-bold text-4xl md:text-5xl text-grad">
                  <Counter to={n} suffix={suffix} isFa={isFa} />
                </p>
                <p className="mt-2 text-sm text-muted">{label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.8 }}
          className="mt-10 font-mono text-xs md:text-sm text-muted">
          node -e &quot;<span className="text-cyan2">amanj.focus</span> =&gt; <span className="text-accent">{`'architecture · scale · reliability'`}</span>&quot;
        </motion.p>
      </div>
    </section>
  );
}
