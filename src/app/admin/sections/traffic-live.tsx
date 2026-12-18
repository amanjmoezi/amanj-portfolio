'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link2, Copy, Check, Megaphone, Monitor, Smartphone, Tablet, Radio } from 'lucide-react';
import type { AnalyticsPayload, RecentVisit } from '@/lib/analytics';
import { sourceColor, flagEmoji } from '@/lib/analytics-sources';
import { fmtDuration } from './traffic-charts';

/* ============================ Campaigns + UTM builder ============================ */
const SOURCE_HINTS = ['instagram', 'google', 'telegram', 'linkedin', 'x', 'youtube', 'tiktok', 'newsletter', 'resume'];
const MEDIUM_HINTS = ['bio', 'story', 'post', 'cpc', 'social', 'email', 'referral'];

export function CampaignsCard({ campaigns, notify }: { campaigns: AnalyticsPayload['campaigns']; notify: (msg: string, type?: 'ok' | 'err') => void }) {
  const [path, setPath] = useState('/');
  const [source, setSource] = useState('instagram');
  const [medium, setMedium] = useState('bio');
  const [campaign, setCampaign] = useState('portfolio');
  const [origin, setOrigin] = useState('');
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, []);

  const link = useMemo(() => {
    const p = '/' + path.replace(/^\/+/, '');
    const qs = new URLSearchParams();
    if (source.trim()) qs.set('utm_source', source.trim().toLowerCase());
    if (medium.trim()) qs.set('utm_medium', medium.trim().toLowerCase());
    if (campaign.trim()) qs.set('utm_campaign', campaign.trim());
    const q = qs.toString();
    return `${origin || 'https://your-domain.com'}${p}${q ? '?' + q : ''}`;
  }, [origin, path, source, medium, campaign]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      notify('Campaign link copied');
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Could not access clipboard', 'err');
    }
  };

  const inputCls = 'w-full rounded-xl bg-surface/80 border border-line/12 px-3 py-2 text-xs text-ink placeholder:text-muted/70 outline-none focus:border-accent/60';
  const labelCls = 'block text-[10px] font-mono uppercase tracking-[0.14em] text-muted mb-1';

  return (
    <div className="glass rounded-3xl p-5 md:p-6 flex flex-col">
      <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-1">
        <Link2 size={16} className="text-accent" aria-hidden /> Campaign link builder
      </h2>
      <p className="text-xs text-muted mb-4 leading-relaxed">
        Some apps (Instagram in-app browser, WhatsApp) strip the referrer. Tag your links with UTM parameters to attribute every click.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="utm-path" className={labelCls}>Destination path</label>
          <input id="utm-path" value={path} onChange={(e) => setPath(e.target.value)} className={inputCls + ' font-mono'} placeholder="/" />
        </div>
        <div>
          <label htmlFor="utm-source" className={labelCls}>Source</label>
          <input id="utm-source" list="utm-source-list" value={source} onChange={(e) => setSource(e.target.value)} className={inputCls} placeholder="instagram" />
          <datalist id="utm-source-list">{SOURCE_HINTS.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div>
          <label htmlFor="utm-medium" className={labelCls}>Medium</label>
          <input id="utm-medium" list="utm-medium-list" value={medium} onChange={(e) => setMedium(e.target.value)} className={inputCls} placeholder="bio" />
          <datalist id="utm-medium-list">{MEDIUM_HINTS.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div>
          <label htmlFor="utm-campaign" className={labelCls}>Campaign</label>
          <input id="utm-campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} className={inputCls} placeholder="portfolio-launch" />
        </div>
      </div>

      <div className="mt-3 flex items-stretch gap-2">
        <code className="flex-1 min-w-0 rounded-xl border border-dashed border-accent/30 bg-accent/5 px-3 py-2.5 text-[11px] font-mono text-accent break-all leading-relaxed">{link}</code>
        <button onClick={copy} aria-label="Copy campaign link"
          className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white bg-gradient-to-r from-accent-soft to-violet2 hover:brightness-110 active:scale-[0.98]">
          {copied ? <><Check size={14} aria-hidden /> Copied</> : <><Copy size={14} aria-hidden /> Copy</>}
        </button>
      </div>

      {campaigns.length > 0 && (
        <div className="mt-5 pt-4 border-t border-line/10">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-2.5 flex items-center gap-1.5"><Megaphone size={12} aria-hidden /> Campaign performance</p>
          <ul className="space-y-2">
            {campaigns.map((c) => (
              <li key={`${c.source}-${c.campaign}`} className="flex items-center gap-2.5 text-xs rounded-xl border border-line/10 bg-surface/40 px-3 py-2">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: sourceColor(c.source.toLowerCase()) }} aria-hidden />
                <span className="font-medium text-ink/90 truncate">{c.campaign}</span>
                <span className="text-muted truncate">via {c.source}</span>
                <span className="ms-auto font-display font-semibold text-ink tabular-nums shrink-0">{c.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ============================ Recent visits ============================ */
function ago(ts: number): string {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

function DeviceIcon({ device }: { device: string }) {
  if (device === 'mobile') return <Smartphone size={12} aria-hidden />;
  if (device === 'tablet') return <Tablet size={12} aria-hidden />;
  return <Monitor size={12} aria-hidden />;
}

function VisitRow({ v }: { v: RecentVisit }) {
  const color = sourceColor(v.source, v.sourceCategory);
  return (
    <li className="flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-2xl border border-line/10 bg-surface/40 px-3.5 py-3">
      <span className="grid place-items-center h-9 w-9 rounded-xl bg-surface border border-line/10 text-base shrink-0" title={v.country || 'Unknown'}>
        {flagEmoji(v.countryCode)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-medium text-ink truncate">{v.country || 'Unknown'}{v.city ? <span className="text-muted font-normal"> · {v.city}</span> : null}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ color, backgroundColor: color + '1a' }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden /> {v.sourceLabel}
          </span>
          {v.utmCampaign && <span className="rounded-full bg-line/10 px-2 py-0.5 text-[10px] font-mono text-muted">utm: {v.utmCampaign}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted mt-1">
          <span className="font-mono text-accent/90 truncate max-w-[220px]">{v.path}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1"><DeviceIcon device={v.device} /> {v.browser} on {v.os}</span>
        </div>
      </div>
      <div className="ms-auto text-end shrink-0">
        <p className="text-[11px] font-mono text-muted">{ago(v.createdTs)}</p>
        <p className="text-[11px] text-muted/80 mt-0.5">{v.durationMs > 0 ? fmtDuration(v.durationMs) : '—'} · {v.scrollDepth > 0 ? `${v.scrollDepth}% scroll` : 'scroll —'}</p>
      </div>
    </li>
  );
}

export function RecentVisitsCard({ recent, live }: { recent: RecentVisit[]; live: number }) {
  return (
    <div className="glass rounded-3xl p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
            <Radio size={16} className={live > 0 ? 'text-emerald-400' : 'text-accent'} aria-hidden /> Live visit feed
          </h2>
          <p className="text-xs text-muted mt-0.5">Latest page views with source, location, device and engagement.</p>
        </div>
        {live > 0 && (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-400">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {live} online now
          </span>
        )}
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-muted py-8 text-center">No visits yet. Open the public site in another tab to watch live traffic appear here.</p>
      ) : (
        <ul className="space-y-2">
          {recent.map((v) => <VisitRow key={v.id} v={v} />)}
        </ul>
      )}
    </div>
  );
}
