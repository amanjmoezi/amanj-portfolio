import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

/** ---------- Hashing & IP ---------- */
export function hashIp(ip: string): string {
  const salt = process.env.ANALYTICS_SALT || 'amanj-portfolio-analytics';
  return crypto.createHash('sha256').update(`${salt}::${ip}`).digest('hex').slice(0, 32);
}

export function extractIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  let ip = fwd ? fwd.split(',')[0].trim() : '';
  if (!ip) {
    ip = req.headers.get('cf-connecting-ip')
      || req.headers.get('x-real-ip')
      || req.headers.get('x-vercel-forwarded-for')
      || req.headers.get('fastly-client-ip')
      || '';
  }
  ip = ip.replace(/^"|"$/g, '').trim();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip.includes('%')) ip = ip.split('%')[0];
  return ip;
}

export function isPrivateIp(ip: string): boolean {
  if (!ip) return true;
  return ip === '::1' || ip === '127.0.0.1' || ip === '0.0.0.0'
    || /^10\./.test(ip) || /^192\.168\./.test(ip) || /^169\.254\./.test(ip)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
    || /^(fc|fd|fe80)/i.test(ip);
}

/** ---------- User-Agent parsing ---------- */
export interface UaInfo { isBot: boolean; device: 'desktop' | 'mobile' | 'tablet'; browser: string; os: string }

const BOT_RE = /bot|crawler|spider|crawl|slurp|bingpreview|facebookexternalhit|embedly|outbrain|pinterest\/|vkshare|w3c_validator|lighthouse|pagespeed|headlesschrome|curl\/|wget\/|python-requests|python-urllib|httpx|axios\/|node-fetch|undici|go-http-client|okhttp|postmanruntime|insomnia|gtmetrix|screaming frog|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|applebot|yandexbot|duckduckbot|baiduspider|sogou|exabot|ia_archiver|archive\.org_bot|googlebot|adsbot-google|slackbot|discordbot|telegrambot|whatsapp\/|twitterbot|linkedinbot|skypeuripreview|vkshare|quora link preview|bitlybot|feedfetcher|mediapartners-google|storebot-google/i;

export function parseUa(input: string): UaInfo {
  const ua = input || '';
  const isBot = !ua || BOT_RE.test(ua);
  let device: UaInfo['device'] = 'desktop';
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) device = 'tablet';
  else if (/mobi|iphone|ipod|android|windows phone|opera mini|iemobile/i.test(ua)) device = 'mobile';

  let browser = 'Other';
  if (/edg(e|a|ios)?\//i.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
  else if (/samsungbrowser\//i.test(ua)) browser = 'Samsung Internet';
  else if (/firefox\/|fxios\//i.test(ua)) browser = 'Firefox';
  else if (/chrome\/|crios\//i.test(ua) && !/chromium/i.test(ua)) browser = 'Chrome';
  else if (/safari\//i.test(ua)) browser = 'Safari';
  else if (/curl\//i.test(ua)) browser = 'curl';

  let os = 'Other';
  if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/windows nt/i.test(ua)) os = 'Windows';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/cros/i.test(ua)) os = 'ChromeOS';
  else if (/linux|x11/i.test(ua)) os = 'Linux';

  return { isBot, device, browser, os };
}

/** ---------- Country helpers ---------- */
let regionNames: Intl.DisplayNames | null = null;

export function countryName(code: string): string {
  if (!code) return 'Unknown';
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code.toUpperCase()) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/** Common IANA timezones → ISO country codes (offline heuristic for local/private IPs). */
export const TZ_COUNTRY: Record<string, string> = {
  'Asia/Tehran': 'IR', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA',
  'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Baghdad': 'IQ', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB',
  'Asia/Damascus': 'SY', 'Asia/Jerusalem': 'IL', 'Asia/Gaza': 'PS', 'Asia/Kabul': 'AF', 'Asia/Karachi': 'PK',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Kathmandu': 'NP', 'Asia/Colombo': 'LK',
  'Asia/Bangkok': 'TH', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Jakarta': 'ID', 'Asia/Makassar': 'ID',
  'Asia/Kuala_Lumpur': 'MY', 'Asia/Singapore': 'SG', 'Asia/Manila': 'PH', 'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW', 'Asia/Shanghai': 'CN', 'Asia/Chongqing': 'CN', 'Asia/Urumqi': 'CN', 'Asia/Seoul': 'KR',
  'Asia/Tokyo': 'JP', 'Asia/Ulaanbaatar': 'MN', 'Asia/Baku': 'AZ', 'Asia/Tbilisi': 'GE', 'Asia/Yerevan': 'AM',
  'Asia/Almaty': 'KZ', 'Asia/Tashkent': 'UZ', 'Asia/Bishkek': 'KG', 'Asia/Dushanbe': 'TJ', 'Asia/Ashgabat': 'TM',
  'Europe/Moscow': 'RU', 'Asia/Yekaterinburg': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Vladivostok': 'RU',
  'Europe/Istanbul': 'TR', 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI',
  'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ', 'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO',
  'Europe/Athens': 'GR', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA', 'Europe/Belgrade': 'RS',
  'Europe/Zagreb': 'HR', 'Europe/Sofia': 'BG', 'Europe/Bratislava': 'SK', 'Europe/Ljubljana': 'SI',
  'Europe/Vilnius': 'LT', 'Europe/Riga': 'LV', 'Europe/Tallinn': 'EE', 'Europe/Minsk': 'BY',
  'Africa/Cairo': 'EG', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA',
  'Africa/Casablanca': 'MA', 'Africa/Tunis': 'TN', 'Africa/Algiers': 'DZ', 'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
  'America/Phoenix': 'US', 'America/Los_Angeles': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA',
  'America/Halifax': 'CA', 'America/Mexico_City': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX',
  'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Santiago': 'CL', 'America/Argentina/Buenos_Aires': 'AR',
  'America/Sao_Paulo': 'BR', 'America/Manaus': 'BR', 'America/Caracas': 'VE', 'America/Panama': 'PA',
  'America/Havana': 'CU', 'America/Santo_Domingo': 'DO', 'America/Guatemala': 'GT', 'America/La_Paz': 'BO',
  'America/Asuncion': 'PY', 'America/Montevideo': 'UY', 'America/Quito': 'EC',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU', 'Pacific/Auckland': 'NZ',
};

export interface GeoResult { countryCode: string; country: string; city: string; region: string }

const UNKNOWN: GeoResult = { countryCode: '', country: 'Unknown', city: '', region: '' };
const memGeo = new Map<string, GeoResult>();

export function geoFromTimezone(tz?: string): GeoResult | null {
  if (!tz) return null;
  const code = TZ_COUNTRY[tz];
  if (!code) return null;
  const cityPart = tz.split('/').pop()?.replace(/_/g, ' ') ?? '';
  return { countryCode: code, country: countryName(code), city: cityPart, region: '' };
}

function fromEdgeHeaders(req: NextRequest): GeoResult | null {
  const code = (req.headers.get('cf-ipcountry')
    || req.headers.get('x-vercel-ip-country')
    || req.headers.get('cloudfront-viewer-country')
    || req.headers.get('fastly-country')
    || req.headers.get('x-country-code')
    || req.headers.get('x-geo-country')
    || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX' || code === 'T1') return null;
  const rawCity = req.headers.get('x-vercel-ip-city') || req.headers.get('cf-ipcity') || '';
  let city = rawCity;
  try { city = decodeURIComponent(rawCity); } catch { /* keep raw */ }
  return { countryCode: code, country: countryName(code), city, region: (req.headers.get('x-vercel-ip-country-region') || '').toUpperCase() };
}

/**
 * Multi-layer geo resolution:
 *   edge/CDN headers → in-memory & DB cache → ipwho.is (public IP) → timezone heuristic → unknown
 */
export async function resolveGeo(req: NextRequest, ip: string, ipHash: string, timezone?: string): Promise<GeoResult> {
  const edge = fromEdgeHeaders(req);
  if (edge) return edge;

  if (isPrivateIp(ip)) return geoFromTimezone(timezone) ?? UNKNOWN;

  const cached = memGeo.get(ipHash);
  if (cached) return cached;
  const dbCached = await readCachedGeo(ipHash);
  if (dbCached) return dbCached;

  try {
    const ctrl = AbortSignal.timeout(1800);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code,region,city`, { signal: ctrl });
    if (res.ok) {
      const data = (await res.json()) as { success?: boolean; country?: string; country_code?: string; region?: string; city?: string };
      if (data.success !== false && data.country_code && data.country_code !== 'XX') {
        const geo: GeoResult = {
          countryCode: data.country_code.toUpperCase(),
          country: data.country || countryName(data.country_code),
          city: data.city || '',
          region: data.region || '',
        };
        if (memGeo.size > 800) memGeo.clear();
        memGeo.set(ipHash, geo);
        try {
          const { setGeoCache } = await import('./db');
          setGeoCache(ipHash, { country_code: geo.countryCode, country: geo.country, region: geo.region, city: geo.city });
        } catch { /* non-fatal */ }
        return geo;
      }
    }
  } catch { /* offline or timeout — fall through */ }

  return geoFromTimezone(timezone) ?? UNKNOWN;
}

export async function readCachedGeo(ipHash: string): Promise<GeoResult | null> {
  const cached = memGeo.get(ipHash);
  if (cached) return cached;
  try {
    const { getGeoCache } = await import('./db');
    const row = getGeoCache(ipHash);
    if (row && row.country_code) {
      const geo: GeoResult = { countryCode: row.country_code, country: row.country, city: row.city, region: row.region };
      memGeo.set(ipHash, geo);
      return geo;
    }
  } catch { /* ignore */ }
  return null;
}
