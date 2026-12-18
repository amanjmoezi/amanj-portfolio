'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '@/lib/i18n';
import { SectionHead } from './ui';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

const PANELS = [
  { grad: 'from-indigo-600 via-violet-600 to-fuchsia-600', en: 'Architecture', fa: 'معماری', sub: ['Boundaries that hold at 100×', 'مرزهایی که در ۱۰۰ برابر ترافیک هم دوام می‌آورند'] },
  { grad: 'from-cyan-500 via-sky-600 to-indigo-600', en: 'Real-time', fa: 'بلادرنگ', sub: ['2M events / sec, zero loss', 'دو میلیون رویداد در ثانیه، بدون از دست رفتن'] },
  { grad: 'from-rose-500 via-pink-600 to-violet-600', en: 'Scale', fa: 'مقیاس', sub: ['40k transactions every day', '۴۰ هزار تراکنش در هر روز'] },
  { grad: 'from-emerald-500 via-teal-600 to-cyan-600', en: 'Security', fa: 'امنیت', sub: ['Zero-trust by default', 'Zero-trust به‌صورت پیش‌فرض'] },
  { grad: 'from-amber-500 via-orange-600 to-rose-600', en: 'Performance', fa: 'عملکرد', sub: ['p99 under 100ms, always', 'p99 همیشه زیر ۱۰۰ میلی‌ثانیه'] },
];

/** Second pinned horizontal journey: giant discipline panels slide past with inner parallax. */
export default function HorizontalStrip() {
  const { t, isFa } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current, track = trackRef.current;
    if (!section || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const amt = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const rtl = document.documentElement.dir === 'rtl';
      const tween = gsap.to(track, {
        x: () => (rtl ? amt() : -amt()), ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${amt()}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
      });
      const tweens: gsap.core.Tween[] = [];
      track.querySelectorAll<HTMLElement>('.strip-panel').forEach((panel) => {
        const word = panel.querySelector('.strip-word');
        if (word) tweens.push(gsap.fromTo(word, { x: -50 }, {
          x: 50, ease: 'none',
          scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        }));
        tweens.push(gsap.fromTo(panel, { rotateY: -10, scale: 0.96 }, {
          rotateY: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 95%', end: 'left 50%', scrub: true },
        }));
      });
      return () => { tweens.forEach((tw) => { tw.scrollTrigger?.kill(); tw.kill(); }); tween.scrollTrigger?.kill(); tween.kill(); gsap.set(track, { x: 0 }); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="strip-title" className="relative overflow-hidden py-24 md:py-0 md:h-screen md:flex md:flex-col md:justify-center">
      <div aria-hidden className="blob w-[460px] h-[460px] bg-violet2/14 top-10 -start-32" data-px="0.6" />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-10" id="strip-title">
        <SectionHead label={isFa ? 'به‌صورت افقی بچرخید' : 'Scroll sideways'} title={isFa ? 'دنیای من، در پنج کلمه' : 'My world, in five words'} />
      </div>
      <div ref={trackRef} className="rail flex gap-5 md:gap-7 px-5 md:px-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 will-change-transform">
        {PANELS.map((p, i) => (
          <article key={p.en} data-cursor={isFa ? 'ادامه' : 'SCROLL'} className={`strip-panel relative h-[46vh] md:h-[54vh] w-[82vw] sm:w-[480px] shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${p.grad} border border-white/15 shadow-card`}>
            <div aria-hidden className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at 20% 15%, white 0, transparent 45%), radial-gradient(circle at 85% 90%, black 0, transparent 55%)' }} />
            <span aria-hidden className="absolute top-5 start-6 font-mono text-xs text-white/70">0{i + 1} / 0{PANELS.length}</span>
            <span aria-hidden className="strip-word absolute inset-x-0 top-[16%] text-center font-display font-bold text-[19vw] md:text-[7.5rem] leading-none text-white/12 whitespace-nowrap select-none" dir="ltr">
              {p.en.toUpperCase()}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
              <h3 className="font-display font-bold text-3xl md:text-4xl text-white">{isFa ? p.fa : p.en}</h3>
              <p className="mt-2 text-white/80">{isFa ? p.sub[1] : p.sub[0]}</p>
            </div>
          </article>
        ))}
        <div aria-hidden className="hidden md:flex w-[200px] shrink-0 items-center justify-center font-mono text-xs tracking-mega uppercase text-muted">→ → →</div>
      </div>
      <p className="mx-auto w-full max-w-7xl px-5 md:px-10 mt-6 font-mono text-[10px] tracking-mega uppercase text-muted">{t('scroll')} — {isFa ? 'به‌صورت افقی' : 'sideways'}</p>
    </section>
  );
}
