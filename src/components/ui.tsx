'use client';
import { useEffect, useRef, useState, ReactNode, MouseEvent } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useLang } from '@/lib/i18n';

/** Magnetic wrapper: element gently follows the pointer and springs back. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const onMove = (e: MouseEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    ref.current.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={`inline-block transition-transform duration-300 ease-out ${className ?? ''}`}>{children}</div>;
}

/** Scramble/decrypt text effect on view or hover — for section labels. */
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>-_=+*';
export function Scramble({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();
  const run = () => {
    if (reduced || /[\u0600-\u06FF]/.test(text)) { setOut(text); return; }
    let frame = 0;
    const tick = () => {
      frame++;
      const revealed = Math.floor(frame / 2);
      setOut(text.split('').map((c, i) => (i < revealed || c === ' ' ? c : CHARS[Math.floor(Math.random() * CHARS.length)])).join(''));
      if (revealed < text.length) requestAnimationFrame(tick); else setOut(text);
    };
    requestAnimationFrame(tick);
  };
  useEffect(() => { if (inView) run(); }, [inView, text]); // eslint-disable-line
  return <span ref={ref} onMouseEnter={run} className={className} aria-label={text}>{out}</span>;
}

/** Animated number counter (supports Persian digits via locale). */
export function Counter({ to, suffix = '', isFa }: { to: number; suffix?: string; isFa?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduced = useReducedMotion();
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) { setVal(to); return; }
    const start = performance.now(), dur = 1600;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduced]);
  const display = isFa ? String(val).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(val);
  return <span ref={ref}>{display}{suffix}</span>;
}

/** Section heading block with scramble label + reveal title. */
export function SectionHead({ label, title, isFa }: { label: string; title: string; isFa?: boolean }) {
  void isFa;
  return (
    <div className="mb-12 md:mb-16">
      <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.5 }}
        className="font-mono text-xs tracking-mega uppercase text-accent mb-4 flex items-center gap-3">
        <span aria-hidden className="h-px w-10 bg-accent inline-block" />
        <Scramble text={label} />
      </motion.p>
      <h2 className="font-display font-bold text-4xl md:text-6xl leading-[1.08] max-w-3xl" aria-label={title}>
        {title.split(' ').map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom me-[0.24em]" aria-hidden>
            <motion.span className="inline-block will-change-transform" initial={{ y: '115%' }} whileInView={{ y: '0%' }}
              viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.75, delay: 0.06 + i * 0.055, ease: [0.22, 1, 0.36, 1] }}>
              {w}
            </motion.span>
          </span>
        ))}
      </h2>
    </div>
  );
}

/** Reveal on scroll wrapper. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>{children}</motion.div>
  );
}

/** Gradient art panel for a project (deterministic, no external assets). */
const GRADIENTS: Record<string, string> = {
  indigo: 'from-indigo-600 via-violet-600 to-fuchsia-500',
  violet: 'from-violet-600 via-purple-600 to-indigo-500',
  cyan: 'from-cyan-500 via-sky-600 to-indigo-600',
  rose: 'from-rose-500 via-pink-600 to-violet-600',
  amber: 'from-amber-500 via-orange-600 to-rose-500',
  emerald: 'from-emerald-500 via-teal-600 to-cyan-600',
};
export function ProjectArt({ gradient, title }: { gradient: string; title: string }) {
  const { isFa } = useLang();
  return (
    <div aria-hidden className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${GRADIENTS[gradient] ?? GRADIENTS.indigo}`}>
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at 25% 20%, white 0, transparent 45%), radial-gradient(circle at 80% 85%, black 0, transparent 50%)' }} />
      <div className="absolute inset-0 opacity-[0.14]" style={{ backgroundImage: 'linear-gradient(rgb(255 255 255 / .6) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / .6) 1px, transparent 1px)', backgroundSize: '44px 44px' }} />
      <span className="absolute bottom-5 start-6 font-display font-bold text-white/90 text-xl md:text-2xl drop-shadow-lg" dir="auto">{title}</span>
      <span className="absolute top-5 end-6 font-mono text-[10px] tracking-mega uppercase text-white/70">{isFa ? 'پروژه' : 'Project'}</span>
    </div>
  );
}
