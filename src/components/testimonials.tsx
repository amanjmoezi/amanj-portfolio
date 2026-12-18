'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { Testimonial } from '@/lib/db';
import { useLang, pick } from '@/lib/i18n';
import { SectionHead, Reveal } from './ui';

export default function Testimonials({ items }: { items: Testimonial[] }) {
  const { t, isFa } = useLang();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const next = useCallback(() => { setDir(1); setI((v) => (v + 1) % items.length); }, [items.length]);
  const prev = useCallback(() => { setDir(-1); setI((v) => (v - 1 + items.length) % items.length); }, [items.length]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next]);

  if (!items.length) return null;
  const item = items[i];
  const quote = pick(isFa, item, 'quoteFa', 'quote') || item.quote;
  const author = pick(isFa, item, 'authorFa', 'author') || item.author;
  const role = pick(isFa, item, 'roleFa', 'role') || item.role;

  return (
    <section aria-labelledby="testi-title" className="relative py-28 md:py-36 overflow-hidden">
      <div aria-hidden className="blob w-[420px] h-[420px] bg-violet2/15 top-0 start-1/3" />
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        <div id="testi-title"><SectionHead label={t('testiLabel')} title={t('testiTitle')} /></div>
        <Reveal>
          <div className="glass relative rounded-[2rem] px-6 py-10 md:p-14 min-h-[300px] flex flex-col" aria-live="polite">
            <Quote aria-hidden className="absolute top-7 end-8 text-accent/25 rtl:-scale-x-100" size={56} />
            <div className="flex gap-1 text-amber-400 mb-6" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={16} fill="currentColor" aria-hidden />)}
            </div>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.blockquote key={i} custom={dir}
                initial={{ opacity: 0, x: dir * 44 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -44 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="flex-1">
                <p className="font-display text-xl md:text-3xl leading-snug font-medium">&ldquo;{quote}&rdquo;</p>
                <footer className="mt-8 flex items-center gap-4">
                  <span aria-hidden className="grid place-items-center h-12 w-12 rounded-full bg-gradient-to-br from-accent to-cyan2 text-white font-display font-bold">{author.trim()[0]}</span>
                  <span>
                    <cite className="not-italic font-semibold block">{author}</cite>
                    <span className="text-sm text-muted">{role}</span>
                  </span>
                </footer>
              </motion.blockquote>
            </AnimatePresence>

            <div className="mt-10 flex items-center justify-between">
              <div className="flex gap-2" role="tablist" aria-label="Testimonials">
                {items.map((_, d) => (
                  <button key={d} role="tab" aria-selected={d === i} aria-label={`Testimonial ${d + 1}`} onClick={() => { setDir(d > i ? 1 : -1); setI(d); }}
                    className={`h-2 rounded-full transition-all duration-400 ${d === i ? 'w-9 bg-accent' : 'w-2 bg-line/25 hover:bg-line/50'}`} />
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={prev} aria-label="Previous testimonial" className="glass rounded-full h-11 w-11 grid place-items-center hover:border-accent/50 transition"><ChevronLeft size={18} aria-hidden className="rtl:rotate-180" /></button>
                <button onClick={next} aria-label="Next testimonial" className="glass rounded-full h-11 w-11 grid place-items-center hover:border-accent/50 transition"><ChevronRight size={18} aria-hidden className="rtl:rotate-180" /></button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
