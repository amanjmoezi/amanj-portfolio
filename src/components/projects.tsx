'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/lib/db';
import { useLang, pick } from '@/lib/i18n';
import { SectionHead, ProjectArt } from './ui';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

function TiltCard({ p }: { p: Project }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { t, isFa } = useLang();
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) scale(1.02)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  const title = pick(isFa, p, 'titleFa', 'title') || p.title;
  const desc = pick(isFa, p, 'descriptionFa', 'description') || p.description;
  return (
    <a ref={ref} href={p.link || '#'} onMouseMove={onMove} onMouseLeave={onLeave} data-cursor="VIEW"
      className="proj-card glass group relative flex h-[420px] md:h-[480px] w-[84vw] sm:w-[420px] shrink-0 flex-col overflow-hidden rounded-[1.75rem] transition-transform duration-300 ease-out will-change-transform snap-center"
      aria-label={`${title} — ${desc}`}>
      <div className="relative h-[54%] overflow-hidden">
        <div className="proj-art h-full w-[115%] -ms-[7.5%] transition-transform duration-700 ease-out group-hover:scale-[1.06]" data-skew><ProjectArt gradient={p.gradient} title={title} /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" aria-hidden />
        <span className="absolute top-4 end-4 font-mono text-xs bg-black/40 backdrop-blur px-2.5 py-1 rounded-full text-white">{p.year}</span>
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="font-display font-bold text-2xl flex items-center gap-2">
          {title}
          <ArrowUpRight size={19} aria-hidden className="text-accent transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted line-clamp-3">{desc}</p>
        <ul className="mt-auto pt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {p.tags.split(',').filter(Boolean).map((tag) => (
            <li key={tag} className="font-mono text-[10px] uppercase tracking-wider rounded-full border border-line/15 bg-raised/70 px-2.5 py-1 text-muted group-hover:border-accent/40 transition-colors">{tag.trim()}</li>
          ))}
        </ul>
        <span className="sr-only">{t('viewProject')}</span>
      </div>
    </a>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current, track = trackRef.current;
    if (!section || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const getAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const rtl = document.documentElement.dir === 'rtl';
      const tween = gsap.to(track, {
        x: () => (rtl ? getAmount() : -getAmount()),
        ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: () => `+=${getAmount()}`,
          pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progRef.current) progRef.current.style.transform = `scaleX(${self.progress})`;
            if (pctRef.current) pctRef.current.textContent = `${String(Math.round(self.progress * 100)).padStart(3, '0')}%`;
          },
        },
      });

      // Inner art parallax + card entrance, synced to the horizontal scroll.
      const cards = track.querySelectorAll<HTMLElement>('.proj-card');
      const tweens: gsap.core.Tween[] = [];
      cards.forEach((card) => {
        const art = card.querySelector('.proj-art');
        if (art) tweens.push(gsap.fromTo(art, { x: -44 }, {
          x: 44, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        }));
        tweens.push(gsap.fromTo(card, { rotationY: 16, opacity: 0.35 }, {
          rotationY: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 92%', end: 'left 45%', scrub: true },
        }));
      });
      return () => { tweens.forEach((tw) => { tw.scrollTrigger?.kill(); tw.kill(); }); tween.scrollTrigger?.kill(); tween.kill(); gsap.set(track, { x: 0 }); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="projects" aria-labelledby="projects-title" className="relative overflow-hidden py-24 md:py-0 md:h-screen md:flex md:flex-col md:justify-center">
      <div aria-hidden className="blob w-[480px] h-[480px] bg-accent/15 -top-20 start-1/4" data-px="0.6" />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-10" id="projects-title">
        <SectionHead label={t('projectsLabel')} title={t('projectsTitle')} />
      </div>
      <div ref={trackRef}
        className="rail flex gap-5 md:gap-7 px-5 md:px-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-4 md:pb-2 will-change-transform"
        aria-label={t('projectsTitle')}>
        {projects.map((p) => <TiltCard key={p.id} p={p} />)}
        <div aria-hidden className="hidden md:flex w-[240px] shrink-0 items-center justify-center">
          <span className="font-mono text-xs tracking-mega uppercase text-muted rotate-0">→ → →</span>
        </div>
      </div>
      <div className="mx-auto mt-8 hidden w-full max-w-7xl items-center gap-5 px-5 md:px-10 md:flex" aria-hidden>
        <span ref={pctRef} className="font-mono text-xs text-accent tabular-nums w-12">000%</span>
        <div className="h-[3px] flex-1 rounded-full bg-line/12 overflow-hidden">
          <div ref={progRef} className="h-full w-full origin-left rtl:origin-right bg-gradient-to-r from-accent via-violet2 to-cyan2" style={{ transform: 'scaleX(0)' }} />
        </div>
        <span className="font-mono text-[10px] tracking-mega uppercase text-muted">{projects.length} cases</span>
      </div>
    </section>
  );
}
