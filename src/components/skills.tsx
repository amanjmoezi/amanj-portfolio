'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Server, Database, Globe, ShieldCheck, Zap, Layers } from 'lucide-react';
import type { Skill } from '@/lib/db';
import { useLang } from '@/lib/i18n';
import { SectionHead, Reveal } from './ui';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

const MARQUEE_A = ['Node.js', 'TypeScript', 'Express', 'MongoDB', 'Redis', 'Kafka'];
const MARQUEE_B = ['REST', 'GraphQL', 'WebSockets', 'Docker', 'AWS', 'System Design'];

function MarqueeRow({ items, reverse, outline }: { items: string[]; reverse?: boolean; outline?: boolean }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="relative flex overflow-hidden py-1" aria-hidden>
      <div className={`marquee-track flex shrink-0 items-center gap-8 pe-8 whitespace-nowrap ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}>
        {[0, 1].map((half) => (
          <span key={half} className="flex items-center gap-8">
            {row.map((s, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-8">
                <span className={`font-display font-bold text-3xl md:text-5xl ${outline ? 'text-transparent' : 'text-ink/90'}`}
                  style={outline ? { WebkitTextStroke: '1px rgb(var(--ink) / 0.35)' } : undefined}>{s}</span>
                <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

const NODES = [
  { id: 'client', x: 40, y: 130, icon: Globe, en: 'Clients', fa: 'کلاینت' },
  { id: 'gw', x: 200, y: 130, icon: Zap, en: 'API Gateway', fa: 'گیت‌وی' },
  { id: 'api', x: 380, y: 60, icon: Server, en: 'Node Services', fa: 'سرویس Node' },
  { id: 'mongo', x: 560, y: 60, icon: Database, en: 'MongoDB', fa: 'مانگو‌دی‌بی' },
  { id: 'queue', x: 380, y: 200, icon: Layers, en: 'Redis · Kafka', fa: 'صف رویداد' },
  { id: 'auth', x: 560, y: 200, icon: ShieldCheck, en: 'Auth & Security', fa: 'امنیت' },
] as const;
const EDGES: [string, string][] = [['client', 'gw'], ['gw', 'api'], ['gw', 'queue'], ['api', 'mongo'], ['api', 'queue'], ['queue', 'auth'], ['api', 'auth']];

function Diagram() {
  const { isFa } = useLang();
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = svgRef.current; if (!svg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const paths = svg.querySelectorAll<SVGPathElement>('.edge');
    const nodes = svg.querySelectorAll<SVGGElement>('.diag-node');
    const tweens: gsap.core.Tween[] = [];
    tweens.push(gsap.fromTo(nodes, { opacity: 0, scale: 0.4 }, {
      opacity: 1, scale: 1, stagger: 0.12, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: svg, start: 'top 78%', end: 'top 35%', scrub: 0.6 },
    }));
    paths.forEach((path) => {
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      tweens.push(gsap.to(path, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: svg, start: 'top 75%', end: 'bottom 45%', scrub: 0.6 },
      }));
    });
    return () => tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
  }, []);

  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  return (
    <div className="glass rounded-[1.75rem] p-4 md:p-8 overflow-hidden" data-skew>
      <svg ref={svgRef} viewBox="0 0 640 270" className="w-full h-auto min-w-[520px]" role="img"
        aria-label={isFa ? 'نمودار معماری: کلاینت، گیت‌وی، سرویس‌های Node، MongoDB و صف رویداد' : 'Architecture diagram: clients, gateway, Node services, MongoDB and event queues'}>
        <defs>
          <linearGradient id="edgeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgb(var(--accent))" />
            <stop offset="100%" stopColor="rgb(var(--cyan))" />
          </linearGradient>
        </defs>
        {EDGES.map(([a, b], i) => {
          const A = byId[a], B = byId[b];
          const mx = (A.x + B.x) / 2;
          return <path key={i} d={`M ${A.x + 34} ${A.y + 20} C ${mx} ${A.y + 20}, ${mx} ${B.y + 20}, ${B.x - 34} ${B.y + 20}`}
            fill="none" stroke="url(#edgeGrad)" strokeWidth="2" className="edge" opacity="0.85" />;
        })}
        {NODES.map((n) => (
          <g key={n.id} className="diag-node" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={n.x - 34} y={n.y - 20} width="68" height="40" rx="12" fill="rgb(var(--raised))" stroke="rgb(var(--accent) / 0.5)" />
            <circle cx={n.x} cy={n.y} r="4" fill="rgb(var(--accent))" />
            <text x={n.x} y={n.y + 40} textAnchor="middle" fontSize="11" fill="rgb(var(--muted))" fontFamily="inherit">
              {isFa ? n.fa : n.en}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-3 text-center font-mono text-[11px] tracking-widest uppercase text-muted">
        {isFa ? 'معماری نمونه یک سیستم پروداکشن من' : 'Reference architecture · one of my production systems'}
      </p>
    </div>
  );
}

export default function Skills({ skills }: { skills: Skill[] }) {
  const { t } = useLang();
  const groups = skills.reduce<Record<string, Skill[]>>((acc, s) => { (acc[s.category] ??= []).push(s); return acc; }, {});
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-28 md:py-36 overflow-hidden">
      <div aria-hidden className="blob w-[440px] h-[440px] bg-cyan2/12 bottom-0 -start-40" data-px="0.7" />
      <div aria-hidden className="absolute top-8 inset-x-0 text-center font-display font-bold text-[16vw] leading-none outline-text select-none pointer-events-none" data-scroll-x="180" dir="ltr">STACK</div>
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div id="skills-title"><SectionHead label={t('skillsLabel')} title={t('skillsTitle')} /></div>
      </div>

      <div className="space-y-2 mb-14 md:mb-20" role="presentation" data-scroll-x="70">
        <MarqueeRow items={MARQUEE_A} />
        <MarqueeRow items={MARQUEE_B} reverse outline />
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-10 grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        <div className="space-y-8">
          {Object.entries(groups).map(([cat, list], gi) => (
            <Reveal key={cat} delay={gi * 0.06}>
              <h3 className="font-mono text-xs tracking-mega uppercase text-accent mb-4">{cat}</h3>
              <ul className="space-y-4">
                {list.map((s, i) => (
                  <li key={s.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium">{s.name}</span>
                      <span className="font-mono text-muted text-xs">{s.level}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-line/10 overflow-hidden" role="progressbar" aria-valuenow={s.level} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                      <motion.div initial={{ width: 0 }} whileInView={{ width: `${s.level}%` }} viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 1.1, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-accent via-violet2 to-cyan2" />
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1} className="lg:sticky lg:top-28">
          <Diagram />
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
            className="mt-5 text-sm text-muted leading-relaxed">
            {t('heroSub')}
          </motion.p>
        </Reveal>
      </div>
    </section>
  );
}
