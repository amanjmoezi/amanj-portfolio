'use client';
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { LanguageProvider } from '@/lib/i18n';
import Cursor from './cursor';
import Preloader from './preloader';
import ScrollFx from './scroll-fx';

const ThemeCtx = createContext<{ dark: boolean; toggle: () => void }>({ dark: true, toggle: () => {} });
export const useTheme = () => useContext(ThemeCtx);

function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0; let lenis: { destroy: () => void; raf: (t: number) => void } | undefined;
    let cancelled = false;
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.15, smoothWheel: true }) as never;
      const loop = (time: number) => { lenis?.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      // Anchor links via lenis
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
        if (!a) return;
        const id = a.getAttribute('href');
        if (id && id.length > 1) {
          const el = document.querySelector(id);
          if (el) { e.preventDefault(); (lenis as unknown as { scrollTo: (t: Element) => void })?.scrollTo(el); }
        }
      };
      document.addEventListener('click', onClick);
      (window as unknown as { __lenisCleanup: () => void }).__lenisCleanup = () => document.removeEventListener('click', onClick);
    });
    return () => { cancelled = true; cancelAnimationFrame(raf); lenis?.destroy(); (window as unknown as { __lenisCleanup?: () => void }).__lenisCleanup?.(); };
  }, []);
}

function ProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 25, mass: 0.4 });
  return (
    <motion.div aria-hidden className="fixed top-0 inset-x-0 h-[3px] z-[90] origin-left rtl:origin-right
      bg-gradient-to-r from-accent via-violet2 to-cyan2" style={{ scaleX }} />
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const initDark = saved ? saved === 'dark' : true;
    setDark(initDark);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  const toggle = useCallback(() => setDark((d) => !d), []);
  useLenis();
  return (
    <ThemeCtx.Provider value={{ dark, toggle }}>
      <LanguageProvider>
        <Preloader />
        <ScrollFx />
        <Cursor />
        <ProgressBar />
        {children}
      </LanguageProvider>
    </ThemeCtx.Provider>
  );
}
