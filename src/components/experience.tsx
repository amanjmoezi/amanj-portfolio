'use client';
import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import type { ExperienceItem } from '@/lib/db';
import { useLang, pick } from '@/lib/i18n';
import { SectionHead } from './ui';

export default function Experience({ items }: { items: ExperienceItem[] }) {
  const { t, isFa } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 55%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 80, damping: 26, mass: 0.4 });

  return (
    <section id="experience" aria-labelledby="exp-title" className="relative py-28 md:py-36 overflow-hidden">
      <div aria-hidden className="blob w-[400px] h-[400px] bg-accent/12 top-20 -end-32" data-px="0.8" />
      <div aria-hidden className="absolute top-10 inset-x-0 text-center font-display font-bold text-[15vw] leading-none outline-text select-none pointer-events-none" data-scroll-x="170" dir="ltr">JOURNEY</div>
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        <div id="exp-title"><SectionHead label={t('expLabel')} title={t('expTitle')} /></div>

        <div ref={ref} className="relative ps-8 md:ps-12">
          {/* Rail + progress fill */}
          <div aria-hidden className="absolute start-[7px] md:start-[11px] top-1 bottom-1 w-[3px] rounded-full bg-line/12 overflow-hidden">
            <motion.div style={{ scaleY }} className="h-full w-full origin-top bg-gradient-to-b from-accent via-violet2 to-cyan2" />
          </div>

          <ol className="space-y-10 md:space-y-14">
            {items.map((e, i) => (
              <motion.li key={e.id} initial={{ opacity: 0, x: i % 2 === 0 ? -72 : 72, rotate: i % 2 === 0 ? -2 : 2 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                viewport={{ once: true, margin: '-70px' }} transition={{ duration: 0.8, delay: 0.05, type: 'spring', stiffness: 90, damping: 16 }}
                className="relative">
                <span aria-hidden className="absolute -start-8 md:-start-12 top-1.5 grid place-items-center h-[17px] w-[17px] md:h-[25px] md:w-[25px] rounded-full border-2 border-accent bg-canvas shadow-glow">
                  <span className="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-accent" />
                </span>
                <div className="glass rounded-3xl p-6 md:p-8 hover:-translate-y-1 transition-transform duration-500">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
                    <h3 className="font-display font-bold text-xl md:text-2xl">{pick(isFa, e, 'roleFa', 'role') || e.role}</h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft/15 border border-accent/30 text-accent text-xs font-semibold px-3 py-1">
                      <Briefcase size={12} aria-hidden /> {e.company}
                    </span>
                    <span className="ms-auto font-mono text-xs text-muted">{pick(isFa, e, 'periodFa', 'period') || e.period}</span>
                  </div>
                  <p className="text-muted leading-relaxed text-[0.95rem]">{pick(isFa, e, 'descriptionFa', 'description') || e.description}</p>
                  <span aria-hidden className="mt-4 block font-mono text-[10px] tracking-mega uppercase text-muted/60">0{i + 1}</span>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
