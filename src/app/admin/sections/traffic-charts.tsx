'use client';
import type { ReactNode } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import type { AnalyticsPayload } from '@/lib/analytics';

export function fmtNum(n: number): string {
  return n.toLocaleString('en-US');
}

export function fmtDuration(ms: number): string {
  if (!ms || ms <= 0) return '—';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m < 60) return sec ? `${m}m ${sec}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function niceCeil(n: number): number {
  if (n <= 4) return 4;
  const mag = Math.pow(10, Math.floor(Math.log10(n)));
  const norm = n / mag;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return step * mag;
}

/* ============================ Area chart ============================ */
export function TrafficChart({ series }: { series: AnalyticsPayload['series'] }) {
  if (!series.length) return null;
  const W = 760, H = 210, L = 36, R = 12, T = 16, B = 28;
  const iw = W - L - R, ih = H - T - B;
  const maxViews = Math.max(1, ...series.map((s) => s.views));
  const niceMax = niceCeil(maxViews);
  const n = series.length;
  const x = (i: number) => L + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => T + ih - (v / niceMax) * ih;
  const buildPath = (key: 'views' | 'visitors') => series.map((s, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(' ');
  const areaPath = `${buildPath('views')} L${x(n - 1).toFixed(1)},${T + ih} L${x(0).toFixed(1)},${T + ih} Z`;
  const labelEvery = Math.max(1, Math.ceil(n / 7));
  const yTicks = [0, niceMax / 2, niceMax];
  const colW = n > 1 ? iw / (n - 1) : iw;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 mb-2 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" aria-hidden /> Page views</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan2" aria-hidden /> Unique visitors</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Page views and unique visitors over time">
        <defs>
          <linearGradient id="trafficArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'rgb(var(--accent))', stopOpacity: 0.35 }} />
            <stop offset="100%" style={{ stopColor: 'rgb(var(--accent))', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="rgb(var(--line) / 0.09)" strokeDasharray={v === 0 ? undefined : '3 4'} />
            <text x={L - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="rgb(var(--muted))" fontFamily="monospace">{Number.isInteger(v) ? v : v.toFixed(1)}</text>
          </g>
        ))}
        <path d={areaPath} fill="url(#trafficArea)" />
        <path d={buildPath('visitors')} fill="none" style={{ stroke: 'rgb(var(--cyan))' }} strokeWidth="1.6" strokeDasharray="4 4" strokeLinejoin="round" strokeLinecap="round" />
        <path d={buildPath('views')} fill="none" style={{ stroke: 'rgb(var(--accent))' }} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        {n <= 31 && series.map((s, i) => (
          <circle key={s.date} cx={x(i)} cy={y(s.views)} r={n <= 14 ? 3 : 2} style={{ fill: 'rgb(var(--canvas))', stroke: 'rgb(var(--accent))' }} strokeWidth="1.8" />
        ))}
        {series.map((s, i) => (
          <rect key={`hit-${s.date}`} x={Math.max(L, x(i) - colW / 2)} y={T} width={colW} height={ih} fill="transparent" style={{ cursor: 'crosshair' }}>
            <title>{`${s.label} — ${s.views} view${s.views === 1 ? '' : 's'} · ${s.visitors} visitor${s.visitors === 1 ? '' : 's'}`}</title>
          </rect>
        ))}
        {series.map((s, i) => (i % labelEvery === 0 || i === n - 1) && (
          <text key={`x-${s.date}`} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} fontSize="10" fill="rgb(var(--muted))" fontFamily="monospace">{s.label}</text>
        ))}
      </svg>
    </div>
  );
}

/* ============================ Devices card ============================ */
const DEVICE_META: Record<string, { label: string; color: string; icon: ReactNode }> = {
  desktop: { label: 'Desktop', color: '#818CF8', icon: <Monitor size={15} aria-hidden /> },
  mobile: { label: 'Mobile', color: '#22D3EE', icon: <Smartphone size={15} aria-hidden /> },
  tablet: { label: 'Tablet', color: '#C084FC', icon: <Tablet size={15} aria-hidden /> },
  other: { label: 'Other', color: '#94A3B8', icon: <Monitor size={15} aria-hidden /> },
};

export function DevicesCard({ devices, browsers, os, totalViews }: {
  devices: AnalyticsPayload['devices']; browsers: AnalyticsPayload['browsers']; os: AnalyticsPayload['os']; totalViews: number;
}) {
  const items = devices.map((d) => ({ key: d.key, count: d.count, ...(DEVICE_META[d.key] ?? DEVICE_META.other) }));
  const sum = items.reduce((s, d) => s + d.count, 0) || 1;
  const C = 2 * Math.PI * 42;
  let acc = 0;
  const segments = items.map((d) => {
    const frac = d.count / sum;
    const seg = { ...d, frac, dash: frac * C, offset: acc * C };
    acc += frac;
    return seg;
  });
  const maxBrowser = Math.max(1, ...browsers.map((b) => b.count));

  return (
    <div className="glass rounded-3xl p-5 md:p-6 flex flex-col">
      <h2 className="font-display font-semibold text-[15px] text-ink mb-4">Devices & browsers</h2>
      {sum <= 1 && items.length === 0 ? (
        <p className="text-sm text-muted flex-1 grid place-items-center text-center py-8">No device data yet.</p>
      ) : (
        <>
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <svg viewBox="0 0 120 120" className="w-28 h-28 -rotate-90" role="img" aria-label="Device breakdown">
                <circle cx="60" cy="60" r="42" fill="none" stroke="rgb(var(--line) / 0.1)" strokeWidth="13" />
                {segments.map((s) => (
                  <circle key={s.key} cx="60" cy="60" r="42" fill="none" stroke={s.color} strokeWidth="13"
                    strokeDasharray={`${Math.max(0.01, s.dash)} ${C}`} strokeDashoffset={-s.offset} />
                ))}
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="font-display font-bold text-xl leading-none tabular-nums text-ink">{fmtNum(totalViews)}</p>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-muted mt-1">views</p>
                </div>
              </div>
            </div>
            <ul className="flex-1 space-y-2.5 min-w-0">
              {segments.map((d) => (
                <li key={d.key} className="flex items-center gap-2.5 text-sm">
                  <span className="grid place-items-center h-7 w-7 rounded-lg shrink-0" style={{ backgroundColor: d.color + '22', color: d.color }} aria-hidden>{d.icon}</span>
                  <span className="text-ink/85 flex-1 truncate">{d.label}</span>
                  <span className="font-mono text-xs text-muted tabular-nums">{Math.round(d.frac * 100)}%</span>
                  <span className="font-display font-semibold text-xs tabular-nums text-ink w-8 text-end">{fmtNum(d.count)}</span>
                </li>
              ))}
            </ul>
          </div>

          {browsers.length > 0 && (
            <div className="mt-5 pt-5 border-t border-line/10">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-3">Browsers</p>
              <ul className="space-y-2">
                {browsers.slice(0, 4).map((b) => (
                  <li key={b.key} className="flex items-center gap-3 text-xs">
                    <span className="w-16 truncate text-ink/80">{b.key}</span>
                    <span className="flex-1 h-1.5 rounded-full bg-line/10 overflow-hidden"><span className="block h-full rounded-full bg-gradient-to-r from-accent-soft to-cyan2" style={{ width: `${(b.count / maxBrowser) * 100}%` }} /></span>
                    <span className="font-mono text-muted tabular-nums w-7 text-end">{b.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {os.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {os.slice(0, 5).map((o) => (
                <span key={o.key} className="inline-flex items-center gap-1.5 rounded-full border border-line/10 bg-surface/50 px-2.5 py-1 text-[11px] text-muted">
                  {o.key} <span className="font-mono text-ink/70">{o.count}</span>
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
