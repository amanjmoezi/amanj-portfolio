import { getVisitsSince, countBotsSince, countLiveVisitors, type VisitRow } from './db';

export interface RecentVisit {
  id: number; path: string; title: string;
  source: string; sourceLabel: string; sourceCategory: string;
  country: string; countryCode: string; city: string;
  device: string; browser: string; os: string;
  utmSource: string; utmCampaign: string;
  durationMs: number; scrollDepth: number; createdAt: string; createdTs: number;
}

export interface AnalyticsPayload {
  range: number;
  generatedAt: string;
  totals: {
    views: number; visitors: number; sessions: number;
    avgDurationMs: number; avgScroll: number; bounceRate: number;
    live: number; bots: number; todayViews: number;
  };
  series: { date: string; label: string; views: number; visitors: number }[];
  sources: { key: string; label: string; category: string; count: number }[];
  countries: { code: string; name: string; count: number }[];
  cities: { city: string; countryCode: string; country: string; count: number }[];
  devices: { key: string; count: number }[];
  browsers: { key: string; count: number }[];
  os: { key: string; count: number }[];
  pages: { path: string; count: number }[];
  campaigns: { source: string; campaign: string; count: number }[];
  recent: RecentVisit[];
}

const DAY = 86_400_000;

function dayKey(ts: number): string {
  return new Date(ts).toISOString().slice(0, 10);
}

function inc<K>(map: Map<K, number>, key: K, by = 1) {
  map.set(key, (map.get(key) ?? 0) + by);
}

export function buildAnalytics(days: number): AnalyticsPayload {
  const now = Date.now();
  const since = now - days * DAY;
  const rows = getVisitsSince(since);

  // --- Daily series (zero-filled) ---
  const seriesMap = new Map<string, { date: string; label: string; views: number; visitors: Set<string> }>();
  for (let i = days - 1; i >= 0; i--) {
    const ts = now - i * DAY;
    const key = dayKey(ts);
    const label = new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    seriesMap.set(key, { date: key, label, views: 0, visitors: new Set() });
  }

  const sourceMap = new Map<string, { key: string; label: string; category: string; count: number }>();
  const countryMap = new Map<string, { code: string; name: string; count: number }>();
  const cityMap = new Map<string, { city: string; countryCode: string; country: string; count: number }>();
  const deviceMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const osMap = new Map<string, number>();
  const pageMap = new Map<string, number>();
  const campaignMap = new Map<string, { source: string; campaign: string; count: number }>();

  const visitorSet = new Set<string>();
  const sessionViews = new Map<string, number>();
  const sessionDuration = new Map<string, number>();
  let scrollSum = 0;

  for (const r of rows) {
    const visitor = r.visitorId || `anon-${r.id}`;
    const session = r.sessionId || `anon-${r.id}`;
    visitorSet.add(visitor);

    const day = seriesMap.get(dayKey(r.createdTs));
    if (day) { day.views++; day.visitors.add(visitor); }

    inc(sessionViews, session);
    sessionDuration.set(session, (sessionDuration.get(session) ?? 0) + (r.durationMs > 0 ? r.durationMs : 0));
    scrollSum += r.scrollDepth;

    const sKey = r.source || 'direct';
    const s = sourceMap.get(sKey);
    if (s) s.count++;
    else sourceMap.set(sKey, { key: sKey, label: r.sourceLabel || 'Direct', category: r.sourceCategory || 'direct', count: 1 });

    const cCode = r.countryCode || 'XX';
    const cName = r.country || 'Unknown';
    const c = countryMap.get(cCode);
    if (c) c.count++;
    else countryMap.set(cCode, { code: cCode, name: cName, count: 1 });

    if (r.city) {
      const key = `${cCode}|${r.city}`;
      const city = cityMap.get(key);
      if (city) city.count++;
      else cityMap.set(key, { city: r.city, countryCode: r.countryCode, country: cName, count: 1 });
    }

    inc(deviceMap, r.device || 'desktop');
    inc(browserMap, r.browser || 'Other');
    inc(osMap, r.os || 'Other');
    inc(pageMap, r.path || '/');

    if (r.utmCampaign) {
      const key = `${r.utmSource || r.source}|${r.utmCampaign}`;
      const camp = campaignMap.get(key);
      if (camp) camp.count++;
      else campaignMap.set(key, { source: r.utmSource || r.sourceLabel || 'Direct', campaign: r.utmCampaign, count: 1 });
    }
  }

  // --- Session derived metrics ---
  let bounced = 0;
  let durationSessions = 0;
  let durationTotal = 0;
  sessionViews.forEach((views, session) => {
    if (views === 1) bounced++;
    const dur = sessionDuration.get(session) ?? 0;
    if (dur > 0) { durationSessions++; durationTotal += dur; }
  });
  const sessions = sessionViews.size;

  const sorted = <T extends { count: number }>(arr: T[]) => arr.sort((a, b) => b.count - a.count);
const mapToSorted = (m: Map<string, number>) => {
  const out: { key: string; count: number }[] = [];
  m.forEach((count, key) => out.push({ key, count }));
  return out.sort((a, b) => b.count - a.count);
};
  const series = Array.from(seriesMap.values()).map((d) => ({ date: d.date, label: d.label, views: d.views, visitors: d.visitors.size }));

  return {
    range: days,
    generatedAt: new Date(now).toISOString(),
    totals: {
      views: rows.length,
      visitors: visitorSet.size,
      sessions,
      avgDurationMs: durationSessions ? Math.round(durationTotal / durationSessions) : 0,
      avgScroll: rows.length ? Math.round(scrollSum / rows.length) : 0,
      bounceRate: sessions ? Math.round((bounced / sessions) * 100) : 0,
      live: countLiveVisitors(now - 5 * 60_000),
      bots: countBotsSince(since),
      todayViews: series.length ? series[series.length - 1].views : 0,
    },
    series,
    sources: sorted(Array.from(sourceMap.values())).slice(0, 10),
    countries: sorted(Array.from(countryMap.values())).slice(0, 10),
    cities: sorted(Array.from(cityMap.values())).slice(0, 6),
    devices: mapToSorted(deviceMap),
    browsers: mapToSorted(browserMap).slice(0, 6),
    os: mapToSorted(osMap).slice(0, 6),
    pages: sorted(Array.from(pageMap, ([path, count]) => ({ path, count }))).slice(0, 10),
    campaigns: sorted(Array.from(campaignMap.values())).slice(0, 8),
    recent: rows.slice(0, 14).map(toRecent),
  };
}

function toRecent(r: VisitRow): RecentVisit {
  return {
    id: r.id, path: r.path, title: r.title,
    source: r.source, sourceLabel: r.sourceLabel, sourceCategory: r.sourceCategory,
    country: r.country, countryCode: r.countryCode, city: r.city,
    device: r.device, browser: r.browser, os: r.os,
    utmSource: r.utmSource, utmCampaign: r.utmCampaign,
    durationMs: r.durationMs, scrollDepth: r.scrollDepth,
    createdAt: r.createdAt, createdTs: r.createdTs,
  };
}
