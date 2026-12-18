'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLang } from '@/lib/i18n';
import { Magnetic } from './ui';

const WebGLHero = dynamic(() => import('./webgl-hero'), { ssr: false });

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

const EASE = [0.22, 1, 0.36, 1] as const;

function Letters({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom" aria-hidden>
          <motion.span className="hero-letter inline-block will-change-transform" initial={reduced ? false : { y: '110%', rotate: 6 }}
            animate={{ y: '0%', rotate: 0 }} transition={{ duration: 0.9, delay: delay + i * 0.045, ease: EASE }}>
            {c === ' ' ? '\u00A0' : c}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  const { t, isFa } = useLang();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const yBlob = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -90]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  // Mouse parallax on the big name
  const mx = useMotionValue(0); const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });
  const onMouse = (e: React.MouseEvent) => {
    if (reduced) return;
    mx.set((e.clientX / window.innerWidth - 0.5) * 22);
    my.set((e.clientY / window.innerHeight - 0.5) * 14);
  };

  const name1 = isFa ? 'آمانج' : 'AMANJ';
  const name2 = isFa ? 'معزی' : 'MOEZZI';

  // Pinned cinematic exit: letters scatter up as the hero scrolls away.
  useEffect(() => {
    const sec = ref.current;
    if (!sec || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const q = (s: string) => sec.querySelectorAll(s);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', end: '+=105%', pin: true, scrub: 0.6, anticipatePin: 1,
        onUpdate: (self) => window.dispatchEvent(new CustomEvent('hero:progress', { detail: self.progress })),
      },
    });
    tl.fromTo(q('.hero-outline'), { xPercent: 3 }, { xPercent: -14, ease: 'none' }, 0)
      .to(q('.hero-letter'), { y: -90, opacity: 0, rotate: -7, stagger: 0.045, ease: 'power1.in' }, 0)
      .to(q('.hero-fade'), { opacity: 0, y: -42, stagger: 0.06, ease: 'power1.in' }, 0)
      .to(sec.querySelector('canvas') as HTMLElement | null, { scale: 1.18, opacity: 0.25, ease: 'none' }, 0)
      .to(q('.hero-badge'), { scale: 0.5, opacity: 0, ease: 'power1.in' }, 0);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  return (
    <section ref={ref} onMouseMove={onMouse} aria-label={isFa ? 'آمانج معزی — مهندس بک‌اند' : 'Amanj Moezzi — Backend Engineer'}
      className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden pt-28 pb-16">
      <div aria-hidden className="hero-outline absolute top-1/2 -translate-y-1/2 start-0 font-display font-bold text-[26vw] leading-none whitespace-nowrap outline-text select-none pointer-events-none" dir="ltr">
        {isFa ? 'بک‌اند' : 'BACKEND'}
      </div>
      <WebGLHero />
      {/* Gradient mesh blobs */}
      <motion.div style={{ y: yBlob }} aria-hidden className="absolute inset-0">
        <div className="blob w-[520px] h-[520px] bg-accent/25 -top-40 -start-32 animate-float" />
        <div className="blob w-[460px] h-[460px] bg-cyan2/20 top-1/3 -end-40 animate-float" style={{ animationDelay: '-3s' }} />
        <div className="blob w-[380px] h-[380px] bg-violet2/20 bottom-0 start-1/3" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-canvas" />

      <motion.div style={{ opacity, y: yTitle }} className="relative z-10 mx-auto w-full max-w-7xl px-5 md:px-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}
          className="hero-fade flex flex-wrap items-center gap-3 mb-7">
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            {t('available')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted font-mono">
            <MapPin size={13} aria-hidden /> {isFa ? 'تهران · ریموت' : 'Tehran · Remote worldwide'}
          </span>
        </motion.div>

        <motion.h1 style={{ x: smx, y: smy }} className="font-display font-bold leading-[0.92] tracking-tight select-none" aria-label={isFa ? 'آمانج معزی' : 'Amanj Moezzi'}>
          <Letters text={name1} className="block text-[clamp(3.4rem,13vw,11rem)]" />
          <Letters text={name2} delay={0.28} className="block text-[clamp(3.4rem,13vw,11rem)] text-grad" />
        </motion.h1>

        <div className="mt-8 md:mt-10 flex flex-col md:flex-row md:items-end gap-8 md:gap-14">
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7, ease: EASE }}
            className="hero-fade max-w-xl text-lg md:text-xl text-muted leading-relaxed">
            <span className="block font-display font-semibold text-ink text-xl md:text-2xl mb-2">{t('role')}</span>
            {t('heroSub')}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.7, ease: EASE }} className="hero-fade flex flex-wrap items-center gap-4 shrink-0">
            <Magnetic>
              <a href="#projects" className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white bg-gradient-to-r from-accent-soft to-violet2 shadow-glow hover:brightness-110 transition">
                {t('heroCta1')} <ArrowDown size={17} aria-hidden className="transition-transform group-hover:translate-y-0.5 rtl:-scale-x-100" />
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#contact" className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold glass hover:border-accent/50 transition">
                {t('heroCta2')} <ArrowUpRight size={17} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      {/* Rotating circular badge */}
      <div aria-hidden className="hero-badge hero-fade absolute bottom-24 end-10 z-10 hidden lg:block" dir="ltr">
        <svg viewBox="0 0 120 120" className="h-32 w-32 animate-spin-slow text-muted">
          <defs><path id="circ" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" /></defs>
          <text fontSize="10.5" letterSpacing="3.5" fill="currentColor" fontFamily="ui-monospace, monospace">
            <textPath href="#circ">NODE.JS · MONGODB · ARCHITECTURE · SCALE ·</textPath>
          </text>
        </svg>
        <span className="absolute inset-0 grid place-items-center font-display font-bold text-accent text-xl">A</span>
      </div>

      <motion.a href="#about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
        className="hero-fade relative z-10 mt-16 md:mt-20 mx-auto flex flex-col items-center gap-2 text-muted hover:text-ink transition-colors" aria-label={t('scroll')}>
        <span className="font-mono text-[10px] tracking-mega uppercase">{t('scroll')}</span>
        <motion.span animate={reduced ? {} : { y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }} aria-hidden>
          <ArrowDown size={16} />
        </motion.span>
      </motion.a>
    </section>
  );
}
