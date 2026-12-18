'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Languages, Menu, X, ArrowUpRight } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useTheme } from './providers';
import { Magnetic } from './ui';

const IDS = ['#about', '#projects', '#skills', '#experience', '#blog', '#contact'];

export default function Nav() {
  const { t, toggle, lang } = useLang();
  const { dark, toggle: toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const labels = t('nav') as unknown as string[];

  return (
    <motion.header initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-[80] transition-all duration-500 ${scrolled ? 'backdrop-blur-xl bg-canvas/70 border-b border-line/10 shadow-card' : ''}`}>
      <nav aria-label="Primary" className="mx-auto max-w-7xl px-5 md:px-10 h-[68px] flex items-center justify-between gap-4">
        <Link href="/" className="font-display font-bold text-lg tracking-tight flex items-center gap-2" aria-label="Amanj Moezzi — home">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br from-accent to-cyan2 text-white font-mono text-sm shadow-glow" aria-hidden>A</span>
          <span className="hidden sm:inline">amanj<span className="text-accent">.</span>moezi</span>
          <span className="sm:hidden">AM</span>
        </Link>

        <ul className="hidden lg:flex items-center gap-8 text-sm text-muted">
          {labels.map((l, i) => (
            <li key={l}>
              <a href={IDS[i]} className="relative group py-2 hover:text-ink transition-colors">
                <span className="font-mono text-[10px] text-accent me-1.5">0{i + 1}</span>{l}
                <span aria-hidden className="absolute -bottom-0.5 start-0 h-px w-0 group-hover:w-full transition-all duration-300 bg-gradient-to-r from-accent to-cyan2" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 md:gap-3">
          <Magnetic>
            <button onClick={toggle} aria-label={t('lang')} className="glass rounded-full h-10 px-3.5 flex items-center gap-1.5 text-xs font-semibold hover:text-accent transition-colors">
              <Languages size={15} aria-hidden /> {lang === 'en' ? 'فارسی' : 'EN'}
            </button>
          </Magnetic>
          <Magnetic>
            <button onClick={toggleTheme} aria-label={t('theme')} aria-pressed={!dark} className="glass rounded-full h-10 w-10 grid place-items-center hover:text-accent transition-colors">
              {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
            </button>
          </Magnetic>
          <Magnetic className="hidden md:inline-block">
            <a href="#contact" className="rounded-full h-10 px-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-accent-soft to-violet2 hover:shadow-glow transition-shadow">
              {t('heroCta2')} <ArrowUpRight size={15} aria-hidden />
            </a>
          </Magnetic>
          <button className="lg:hidden glass rounded-full h-10 w-10 grid place-items-center" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t('close') : t('menu')}>
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-canvas/95 backdrop-blur-xl border-b border-line/10">
            <ul className="px-6 py-4 space-y-1">
              {labels.map((l, i) => (
                <motion.li key={l} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <a href={IDS[i]} onClick={() => setOpen(false)} className="flex items-center justify-between py-3 font-display text-2xl font-semibold border-b border-line/5">
                    {l} <span className="font-mono text-xs text-muted">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
