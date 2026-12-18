'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/** Brief cinematic intro: counter + name, then curtain lifts. Skipped under reduced-motion. */
export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setGone(true); return; }
    document.body.style.overflow = 'hidden';
    const start = performance.now(), dur = 1300;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setDone(true);
        document.body.style.overflow = '';
        setTimeout(() => setGone(true), 900);
      }
    };
    raf = requestAnimationFrame(tick);
    const fallback = setTimeout(() => { document.body.style.overflow = ''; setDone(true); setGone(true); }, 3000);
    return () => { cancelAnimationFrame(raf); clearTimeout(fallback); document.body.style.overflow = ''; };
  }, []);

  if (gone) return null;
  return (
    <AnimatePresence>
      {!done && (
        <motion.div key="loader" exit={{ y: '-100%' }} transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[200] bg-[#07080d] text-white flex flex-col items-center justify-center" role="status" aria-label="Loading">
          <div className="overflow-hidden">
            <motion.p initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-bold text-3xl md:text-5xl tracking-tight">
              AMANJ <span className="text-grad">MOEZZI</span>
            </motion.p>
          </div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-3 font-mono text-[10px] tracking-mega uppercase text-white/50">
            Backend · Node.js · Architecture
          </motion.p>
          <div className="absolute bottom-10 inset-x-6 md:inset-x-14 flex items-end justify-between">
            <div className="h-[2px] flex-1 me-8 bg-white/10 rounded overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-400 to-cyan-300 origin-left" style={{ width: `${pct}%` }} />
            </div>
            <span className="font-display font-bold text-6xl md:text-8xl leading-none tabular-nums">{pct}<span className="text-indigo-400 text-3xl md:text-4xl align-top">%</span></span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
