'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Users, Clock, MousePointerClick, Radio, RefreshCw, AlertTriangle, ShieldCheck, TrendingUp } from 'lucide-react';
import type { AnalyticsPayload } from '@/lib/analytics';
import type { SectionProps } from '../admin-types';
import { SectionHeader } from '../admin-ui';
import { TrafficChart, DevicesCard, fmtNum, fmtDuration } from './traffic-charts';
import { SourcesCard, CountriesCard, TopPagesCard } from './traffic-cards';
import { CampaignsCard, RecentVisitsCard } from './traffic-live';

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

function Kpi({ icon, label, value, note, tone, pulse }: {
  icon: React.ReactNode; label: string; value: string; note: string; tone: string; pulse?: boolean;
}) {
  return (
    <div className="glass rounded-3xl p-4 md:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className={`grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br ${tone} text-white shadow-lg`} aria-hidden>{icon}</span>
        {pulse && <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden /> live</span>}
      </div>
      <div>
        <p className="font-display font-bold text-[1.65rem] leading-none tabular-nums text-ink">{value}</p>
        <p className="text-[13px] font-medium text-ink/85 mt-1.5">{label}</p>
        <p className="text-[11px] text-muted mt-0.5">{note}</p>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Loading analytics" role="status">
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-[132px] rounded-3xl bg-surface/60 border border-line/10" />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-[300px] rounded-3xl bg-surface/60 border border-line/10" />
        <div className="h-[300px] rounded-3xl bg-surface/60 border border-line/10" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        {[0, 1].map((i) => <div key={i} className="h-[280px] rounded-3xl bg-surface/60 border border-line/10" />)}
      </div>
    </div>
  );
}

export default function TrafficSection({ notify }: SectionProps) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    setData(null);
    fetch(`/api/admin/analytics?days=${days}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 401 ? 'Session expired. Please sign in again.' : 'Could not load analytics.');
        return res.json() as Promise<AnalyticsPayload>;
      })
      .then((json) => { if (alive) { setData(json); setLoading(false); } })
      .catch((e: unknown) => { if (alive) { setError(e instanceof Error ? e.message : 'Could not load analytics.'); setLoading(false); } });
    return () => { alive = false; };
  }, [days]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/admin/analytics?days=${days}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status === 401 ? 'Session expired. Please sign in again.' : 'Could not load analytics.');
      setData(await res.json());
      setError('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not load analytics.');
    } finally {
      setRefreshing(false);
    }
  }, [days]);

  // Live polling while the tab is visible.
  useEffect(() => {
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 15_000);
    return () => window.clearInterval(id);
  }, [refresh]);

  const peak = useMemo(() => {
    if (!data?.series.length) return null;
    let best = data.series[0];
    for (const d of data.series) if (d.views > best.views) best = d;
    return best.views > 0 ? best : null;
  }, [data]);

  return (
    <div>
      <SectionHeader
        title="Traffic & sources"
        sub="First-party analytics — who visits, where they come from and what they do."
        actions={
          <>
            <div className="inline-flex rounded-xl border border-line/12 bg-surface/60 p-1" role="tablist" aria-label="Date range">
              {RANGES.map((r) => (
                <button key={r.days} role="tab" aria-selected={days === r.days} onClick={() => setDays(r.days)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${days === r.days ? 'bg-accent text-white shadow' : 'text-muted hover:text-ink'}`}>
                  {r.label}
                </button>
              ))}
            </div>
            <button onClick={() => { void refresh(); notify('Traffic refreshed'); }} disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-line/12 bg-surface/60 px-4 py-2.5 text-xs font-medium text-ink hover:border-accent/40 disabled:opacity-60">
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} aria-hidden /> Refresh
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-5 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-400" aria-hidden /> First-party · IPs hashed, never stored as plain text · DNT respected</span>
        {data && (
          <span className="font-mono">
            Updated {new Date(data.generatedAt).toLocaleTimeString('en-US', { hour12: false })}
            {data.totals.bots > 0 && <span> · {fmtNum(data.totals.bots)} bot hit{data.totals.bots === 1 ? '' : 's'} filtered</span>}
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-5 flex items-center gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          <AlertTriangle size={15} aria-hidden /> {error}
          <button onClick={() => { void refresh(); }} className="ms-auto text-xs font-semibold underline underline-offset-2">Retry</button>
        </div>
      )}

      {loading && !data ? <Skeleton /> : data ? (
        <div className="space-y-4">
          {/* KPIs */}
          <section aria-label="Traffic summary" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            <Kpi icon={<Eye size={18} />} label="Page views" value={fmtNum(data.totals.views)} note={`${fmtNum(data.totals.todayViews)} today`} tone="from-indigo-500 to-violet-600" />
            <Kpi icon={<Users size={18} />} label="Unique visitors" value={fmtNum(data.totals.visitors)} note={`${fmtNum(data.totals.sessions)} sessions`} tone="from-cyan-500 to-blue-600" />
            <Kpi icon={<Radio size={18} />} label="Live now" value={fmtNum(data.totals.live)} note="active in the last 5 minutes" tone="from-emerald-500 to-teal-600" pulse={data.totals.live > 0} />
            <Kpi icon={<Clock size={18} />} label="Avg. time on page" value={fmtDuration(data.totals.avgDurationMs)} note={`${data.totals.avgScroll}% average scroll depth`} tone="from-amber-500 to-orange-600" />
            <Kpi icon={<MousePointerClick size={18} />} label="Bounce rate" value={`${data.totals.bounceRate}%`} note="sessions with a single page view" tone="from-fuchsia-500 to-purple-600" />
          </section>

          {/* Chart + devices */}
          <section className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 glass rounded-3xl p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
                    <TrendingUp size={16} className="text-accent" aria-hidden /> Visitors over time
                  </h2>
                  <p className="text-xs text-muted mt-0.5">Daily page views and unique visitors · last {data.range} days</p>
                </div>
                {peak && (
                  <span className="rounded-full bg-accent/10 text-accent px-3 py-1 text-[11px] font-medium">
                    Peak: {peak.label} · {fmtNum(peak.views)} view{peak.views === 1 ? '' : 's'}
                  </span>
                )}
              </div>
              <TrafficChart series={data.series} />
            </div>
            <DevicesCard devices={data.devices} browsers={data.browsers} os={data.os} totalViews={data.totals.views} />
          </section>

          {/* Sources + countries */}
          <section className="grid lg:grid-cols-2 gap-4">
            <SourcesCard sources={data.sources} views={data.totals.views} />
            <CountriesCard countries={data.countries} cities={data.cities} views={data.totals.views} />
          </section>

          {/* Pages + campaigns */}
          <section className="grid lg:grid-cols-2 gap-4">
            <TopPagesCard pages={data.pages} views={data.totals.views} />
            <CampaignsCard campaigns={data.campaigns} notify={notify} />
          </section>

          {/* Live feed */}
          <RecentVisitsCard recent={data.recent} live={data.totals.live} />
        </div>
      ) : null}
    </div>
  );
}
