'use client';
import { Sparkle } from 'lucide-react';
import { useLang } from '@/lib/i18n';

/** Tilted gradient band whose position is scrubbed to scroll (data-scroll-x handled by ScrollFx). */
export default function MarqueeBand() {
  const { isFa } = useLang();
  const words = isFa
    ? ['معماری سیستم', 'Node.js', 'MongoDB', 'مقیاس‌پذیری', 'Redis', 'قابلیت اطمینان']
    : ['SYSTEM ARCHITECTURE', 'NODE.JS', 'MONGODB', 'SCALABLE', 'REDIS', 'RELIABLE'];
  const row = [...words, ...words, ...words];
  return (
    <div aria-hidden className="relative -rotate-2 scale-[1.04] my-6 overflow-hidden">
      <div className="w-[130%] -ms-[15%] bg-gradient-to-r from-accent-soft via-violet2 to-cyan2 py-4 md:py-5 shadow-glow" data-scroll-x="160">
        <div className="flex w-max items-center gap-10 whitespace-nowrap pe-10">
          {row.map((w, i) => (
            <span key={i} className="flex items-center gap-10 font-display font-bold text-lg md:text-2xl text-white">
              {w} <Sparkle size={16} className="shrink-0" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
