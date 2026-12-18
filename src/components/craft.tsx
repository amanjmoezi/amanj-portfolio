'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Network, Gauge, Radio, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { SectionHead } from './ui';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  {
    icon: Network, grad: 'from-indigo-600/90 via-violet-600/80 to-fuchsia-600/70',
    en: ['System Architecture', 'Boundaries first: domains, failure modes and consistency budgets — blueprints that stay valid at 100× traffic.'],
    fa: ['معماری سیستم', 'مرزها اول از همه: دامنه‌ها، حالت‌های خرابی و بودجه سازگاری؛ نقشه‌هایی که در ترافیک ۱۰۰ برابری هم معتبر می‌مانند.'],
    tags: ['DDD', 'Event-Driven', 'Modular monoliths'],
  },
  {
    icon: Gauge, grad: 'from-cyan-600/90 via-sky-600/80 to-indigo-600/70',
    en: ['APIs at Scale', 'Idempotent, versioned, observable APIs. p99 under 100ms while handling 40k transactions a day.'],
    fa: ['API در مقیاس بالا', 'APIهای آی‌دمپوتنت، نسخه‌دار و قابل مشاهده. p99 زیر ۱۰۰ میلی‌ثانیه با ۴۰ هزار تراکنش روزانه.'],
    tags: ['Rate limiting', 'Caching', 'Pagination'],
  },
  {
    icon: Radio, grad: 'from-rose-600/90 via-pink-600/80 to-violet-600/70',
    en: ['Real-time Pipelines', 'Streams and queues that never lose an event: ingestion, fan-out and backpressure engineered end to end.'],
    fa: ['پایپ‌لاین‌های بلادرنگ', 'استریم‌ها و صف‌هایی که هیچ رویدادی را گم نمی‌کنند؛ اینجشن، فن‌اوت و بک‌پرشر از ابتدا تا انتها.'],
    tags: ['Redis Streams', 'Kafka', 'WebSockets'],
  },
  {
    icon: ShieldCheck, grad: 'from-emerald-600/90 via-teal-600/80 to-cyan-600/70',
    en: ['Reliability & Security', 'Auth that assumes breach, audits that assume questions. Deploys you can roll back in seconds.'],
    fa: ['قابلیت اطمینان و امنیت', 'احراز هویتی که فرض نفوذ می‌کند و حسابرسی‌ای که فرض سؤال دارد. دیپلوی‌هایی با بازگشت چندثانیه‌ای.'],
    tags: ['Zero-trust', 'Tracing', 'CI/CD'],
  },
];

/** Sticky stacking cards: each new card scrolls over and compresses the previous one. */
export default function Craft() {
  const { t, isFa } = useLang();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const inners = el.querySelectorAll<HTMLElement>('.craft-inner');
    const tweens: gsap.core.Tween[] = [];
    inners.forEach((inner, i) => {
      if (i === 0) return;
      tweens.push(gsap.to(inners[i - 1], {
        scale: 0.92, filter: 'brightness(0.5)', transformOrigin: 'center top', ease: 'none',
        scrollTrigger: { trigger: inner, start: 'top bottom', end: 'top 15%', scrub: true },
      }));
    });
    return () => tweens.forEach((tw) => { tw.scrollTrigger?.kill(); tw.kill(); });
  }, []);

  return (
    <section ref={ref} id="craft" aria-labelledby="craft-title" className="relative py-28 md:py-36 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div id="craft-title">
          <SectionHead label={isFa ? 'حرفه من' : 'The craft'} title={isFa ? 'چهار ستونِ هر سیستمِ من' : 'Four pillars of every system I ship'} />
        </div>
        <div className="relative">
          {CARDS.map((c, i) => {
            const Icon = c.icon;
            const [title, body] = isFa ? c.fa : c.en;
            return (
              <div key={title} className="sticky top-[92px] mb-[14vh] last:mb-0">
                <article className={`craft-inner relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br ${c.grad} p-8 md:p-12 min-h-[62vh] flex flex-col shadow-card will-change-transform`} data-cursor={isFa ? 'بیشتر' : 'MORE'}>
                  <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 85% 15%, white 0, transparent 45%)' }} />
                  <div className="relative flex items-start justify-between">
                    <span className="grid place-items-center h-14 w-14 rounded-2xl bg-white/15 backdrop-blur border border-white/25 text-white"><Icon size={24} aria-hidden /></span>
                    <span aria-hidden className="font-display font-bold text-7xl md:text-8xl text-white/15 leading-none">0{i + 1}</span>
                  </div>
                  <h3 className="relative mt-8 font-display font-bold text-3xl md:text-5xl text-white max-w-xl">{title}</h3>
                  <p className="relative mt-4 text-white/85 text-base md:text-lg leading-relaxed max-w-2xl">{body}</p>
                  <ul className="relative mt-auto pt-10 flex flex-wrap gap-2" aria-label="Topics">
                    {(isFa ? c.tags : c.tags).map((tag) => (
                      <li key={tag} className="font-mono text-[10px] uppercase tracking-wider rounded-full bg-black/25 border border-white/25 px-3 py-1.5 text-white/90">{tag}</li>
                    ))}
                  </ul>
                  <ArrowUpRight aria-hidden className="absolute bottom-8 end-8 text-white/50 rtl:-scale-x-100" size={26} />
                </article>
              </div>
            );
          })}
        </div>
        <p className="mt-10 font-mono text-xs text-muted">{t('scroll')} ↓</p>
      </div>
    </section>
  );
}
