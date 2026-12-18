import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { insertVisit, getFirstVisitBySession, type VisitInput } from '@/lib/db';
import { classifySource } from '@/lib/analytics-sources';
import { extractIp, hashIp, parseUa, resolveGeo } from '@/lib/analytics-geo';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const schema = z.object({
  visitorId: z.string().max(64).optional(),
  sessionId: z.string().max(64).optional(),
  path: z.string().min(1).max(500),
  title: z.string().max(300).optional(),
  referrer: z.string().max(1000).optional(),
  screen: z.string().max(30).optional(),
  language: z.string().max(30).optional(),
  timezone: z.string().max(60).optional(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(160).optional(),
  utmContent: z.string().max(160).optional(),
  utmTerm: z.string().max(160).optional(),
});

const ID_RE = /^[a-zA-Z0-9_-]{6,64}$/;
const rate = new Map<string, { count: number; reset: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = rate.get(key);
  if (!entry || now > entry.reset) { rate.set(key, { count: 1, reset: now + 60_000 }); return false; }
  entry.count++;
  return entry.count > 120;
}

function normalizePath(raw: string): string {
  let p = (raw || '/').split('?')[0].split('#')[0].trim();
  if (!p.startsWith('/')) p = '/' + p;
  return p.slice(0, 300);
}

function baseVisit(partial: Partial<VisitInput>): VisitInput {
  return {
    visitorId: '', sessionId: '', path: '/', title: '', referrer: '',
    source: 'direct', sourceLabel: 'Direct', sourceCategory: 'direct',
    utmSource: '', utmMedium: '', utmCampaign: '', utmContent: '', utmTerm: '',
    countryCode: '', country: '', region: '', city: '', timezone: '', language: '',
    device: 'desktop', browser: '', os: '', screen: '', ipHash: '',
    isBot: 0, durationMs: 0, scrollDepth: 0,
    ...partial,
  };
}

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new NextResponse(null, { status: 204 });
    const body = parsed.data;

    const ip = extractIp(req);
    const ipHash = hashIp(ip || 'unknown');
    if (rateLimited(ipHash)) return new NextResponse(null, { status: 204 });

    const uaStr = req.headers.get('user-agent') || '';
    const ua = parseUa(uaStr);
    const visitorId = body.visitorId && ID_RE.test(body.visitorId) ? body.visitorId : 'v' + hashIp(`${ipHash}|${uaStr}|${Math.floor(Date.now() / 86_400_000)}`).slice(0, 20);
    const sessionId = body.sessionId && ID_RE.test(body.sessionId) ? body.sessionId.slice(0, 64) : 's' + hashIp(`${ipHash}|${uaStr}|${Math.floor(Date.now() / 3_600_000)}`).slice(0, 20);
    const path = normalizePath(body.path);
    if (path.startsWith('/admin') || path.startsWith('/api/')) return new NextResponse(null, { status: 204 });

    // Bots are recorded separately and excluded from human analytics.
    if (ua.isBot) {
      insertVisit(baseVisit({
        visitorId, sessionId, path, title: body.title ?? '', referrer: body.referrer ?? '',
        ipHash, device: ua.device, browser: ua.browser, os: ua.os, isBot: 1,
      }));
      return new NextResponse(null, { status: 204 });
    }

    const utmSource = (body.utmSource ?? '').trim().slice(0, 120);
    const utmMedium = (body.utmMedium ?? '').trim().slice(0, 120);
    const utmCampaign = (body.utmCampaign ?? '').trim().slice(0, 160);
    const utmContent = (body.utmContent ?? '').trim().slice(0, 160);
    const utmTerm = (body.utmTerm ?? '').trim().slice(0, 160);

    // Attribution inheritance: later page views in the same session keep the entry source & geo.
    const prior = getFirstVisitBySession(sessionId);
    const hasNewUtm = !!utmSource;

    let source = 'direct', sourceLabel = 'Direct', sourceCategory = 'direct';
    let finalUtm = { utmSource: '', utmMedium: '', utmCampaign: '', utmContent: '', utmTerm: '' };
    if (prior && !hasNewUtm) {
      source = prior.source; sourceLabel = prior.sourceLabel; sourceCategory = prior.sourceCategory;
      finalUtm = {
        utmSource: prior.utmSource, utmMedium: prior.utmMedium, utmCampaign: prior.utmCampaign,
        utmContent: prior.utmContent, utmTerm: prior.utmTerm,
      };
    } else {
      const info = classifySource({
        referrer: body.referrer,
        utmSource, utmMedium,
        siteHost: req.headers.get('host') || '',
      });
      source = info.key; sourceLabel = info.label; sourceCategory = info.category;
      finalUtm = { utmSource, utmMedium, utmCampaign, utmContent, utmTerm };
    }

    let geo: { countryCode: string; country: string; region: string; city: string };
    if (prior && prior.countryCode) {
      geo = { countryCode: prior.countryCode, country: prior.country, region: prior.region, city: prior.city };
    } else {
      const resolved = await resolveGeo(req, ip, ipHash, body.timezone);
      geo = { countryCode: resolved.countryCode, country: resolved.country, region: resolved.region, city: resolved.city };
    }

    insertVisit(baseVisit({
      visitorId, sessionId, path,
      title: (body.title ?? '').slice(0, 300),
      referrer: (body.referrer ?? '').slice(0, 1000),
      source, sourceLabel, sourceCategory, ...finalUtm,
      countryCode: geo.countryCode, country: geo.country, region: geo.region, city: geo.city,
      timezone: (body.timezone ?? '').slice(0, 60),
      language: (body.language ?? '').slice(0, 30),
      device: ua.device, browser: ua.browser, os: ua.os,
      screen: (body.screen ?? '').slice(0, 30),
      ipHash, isBot: 0,
    }));
  } catch {
    /* Analytics must never break the site — swallow errors. */
  }
  return new NextResponse(null, { status: 204 });
}
