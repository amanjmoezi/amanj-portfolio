'use client';
import { Globe2, MapPin, FileText, ArrowUpRight } from 'lucide-react';
import type { AnalyticsPayload } from '@/lib/analytics';
import { sourceColor, CATEGORY_META, flagEmoji } from '@/lib/analytics-sources';
import { fmtNum } from './traffic-charts';

function EmptyNote({ text }: { text: string }) {
  return <p className="text-sm text-muted py-8 text-center flex-1 grid place-items-center">{text}</p>;
}

/* ============================ Traffic sources ============================ */
export function SourcesCard({ sources, views }: { sources: AnalyticsPayload['sources']; views: number }) {
  const max = Math.max(1, ...sources.map((s) => s.count));
  return (
    <div className="glass rounded-3xl p-5 md:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
            <ArrowUpRight size={16} className="text-accent" aria-hidden /> Where visitors come from
          </h2>
          <p className="text-xs text-muted mt-0.5">Google, social, AI assistants, referrals & campaigns</p>
        </div>
      </div>
      {sources.length === 0 ? <EmptyNote text="No traffic sources recorded yet." /> : (
        <ul className="space-y-3.5">
          {sources.map((s) => {
            const color = sourceColor(s.key, s.category);
            const cat = CATEGORY_META[s.category] ?? CATEGORY_META.referral;
            const share = views ? Math.round((s.count / views) * 100) : 0;
            return (
              <li key={s.key}>
                <div className="flex items-center gap-2 text-sm mb-1.5">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden />
                  <span className="font-medium text-ink/90 truncate">{s.label}</span>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0" style={{ color: cat.color, backgroundColor: cat.color + '1a' }}>{cat.label}</span>
                  <span className="ms-auto font-display font-semibold text-xs tabular-nums text-ink shrink-0">{fmtNum(s.count)}</span>
                  <span className="font-mono text-[11px] text-muted tabular-nums w-9 text-end shrink-0">{share}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-line/10 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(s.count / max) * 100}%`, backgroundColor: color }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ============================ Countries ============================ */
export function CountriesCard({ countries, cities, views }: {
  countries: AnalyticsPayload['countries']; cities: AnalyticsPayload['cities']; views: number;
}) {
  const max = Math.max(1, ...countries.map((c) => c.count));
  return (
    <div className="glass rounded-3xl p-5 md:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
            <Globe2 size={16} className="text-accent" aria-hidden /> Visitors by country
          </h2>
          <p className="text-xs text-muted mt-0.5">Detected from CDN headers, IP geolocation & timezone</p>
        </div>
      </div>
      {countries.length === 0 ? <EmptyNote text="No geographic data yet." /> : (
        <>
          <ul className="space-y-3">
            {countries.map((c) => {
              const share = views ? Math.round((c.count / views) * 100) : 0;
              return (
                <li key={c.code} className="flex items-center gap-3">
                  <span className="grid place-items-center h-8 w-8 rounded-xl bg-surface/70 border border-line/10 text-base shrink-0" aria-hidden>{flagEmoji(c.code)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm mb-1">
                      <span className="font-medium text-ink/90 truncate">{c.name}</span>
                      <span className="ms-auto font-display font-semibold text-xs tabular-nums text-ink">{fmtNum(c.count)}</span>
                      <span className="font-mono text-[11px] text-muted tabular-nums w-9 text-end">{share}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-line/10 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent-soft to-cyan2" style={{ width: `${(c.count / max) * 100}%` }} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {cities.length > 0 && (
            <div className="mt-5 pt-4 border-t border-line/10">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-2.5">Top cities</p>
              <div className="flex flex-wrap gap-1.5">
                {cities.map((c) => (
                  <span key={`${c.countryCode}-${c.city}`} className="inline-flex items-center gap-1.5 rounded-full border border-line/10 bg-surface/50 px-2.5 py-1 text-[11px] text-muted">
                    <MapPin size={11} aria-hidden /> {c.city}
                    <span className="font-mono text-ink/70">{c.count}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ============================ Top pages ============================ */
export function TopPagesCard({ pages, views }: { pages: AnalyticsPayload['pages']; views: number }) {
  const max = Math.max(1, ...pages.map((p) => p.count));
  return (
    <div className="glass rounded-3xl p-5 md:p-6">
      <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-4">
        <FileText size={16} className="text-accent" aria-hidden /> Most visited pages
      </h2>
      {pages.length === 0 ? <EmptyNote text="No page views recorded yet." /> : (
        <ul className="space-y-3">
          {pages.map((p) => {
            const share = views ? Math.round((p.count / views) * 100) : 0;
            return (
              <li key={p.path}>
                <div className="flex items-center gap-2 text-sm mb-1.5">
                  <span className="font-mono text-xs text-ink/90 truncate">{p.path}</span>
                  <span className="ms-auto font-display font-semibold text-xs tabular-nums text-ink shrink-0">{fmtNum(p.count)}</span>
                  <span className="font-mono text-[11px] text-muted tabular-nums w-9 text-end shrink-0">{share}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-line/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-accent-soft to-violet2" style={{ width: `${(p.count / max) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
