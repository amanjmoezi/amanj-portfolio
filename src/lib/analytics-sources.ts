/**
 * Traffic source attribution engine (client/server safe — no Node APIs).
 * Classifies any visit into a named source + category using:
 *   1) UTM parameters (utm_source / utm_medium / utm_campaign)
 *   2) The HTTP referrer hostname
 *   3) Direct fallback
 */

export type SourceCategory =
  | 'search' | 'social' | 'video' | 'ai' | 'email' | 'developer'
  | 'referral' | 'paid' | 'campaign' | 'direct';

export interface SourceInfo {
  key: string;
  label: string;
  category: SourceCategory;
}

interface Rule {
  key: string;
  label: string;
  category: SourceCategory;
  domains?: string[];
  googleHost?: boolean;
  tokens?: string[];
}

const RULES: Rule[] = [
  // ---- Search engines ----
  {
    key: 'google', label: 'Google', category: 'search', googleHost: true,
    domains: ['google.com', 'googleads.g.doubleclick.net'],
    tokens: ['google', 'google-ads', 'google_ads', 'googleads', 'adwords', 'google-search', 'google_organic', 'googleshopping'],
  },
  { key: 'bing', label: 'Bing', category: 'search', domains: ['bing.com', 'cn.bing.com'], tokens: ['bing', 'bing_ads', 'bing-ads', 'microsoft-bing'] },
  { key: 'yahoo', label: 'Yahoo', category: 'search', domains: ['search.yahoo.com', 'yahoo.com'], tokens: ['yahoo', 'yahoo-search'] },
  { key: 'duckduckgo', label: 'DuckDuckGo', category: 'search', domains: ['duckduckgo.com'], tokens: ['duckduckgo', 'ddg'] },
  { key: 'yandex', label: 'Yandex', category: 'search', domains: ['yandex.ru', 'yandex.com', 'ya.ru'], tokens: ['yandex'] },
  { key: 'baidu', label: 'Baidu', category: 'search', domains: ['baidu.com'], tokens: ['baidu'] },
  { key: 'ecosia', label: 'Ecosia', category: 'search', domains: ['ecosia.org'], tokens: ['ecosia'] },
  { key: 'brave', label: 'Brave Search', category: 'search', domains: ['search.brave.com'], tokens: ['brave', 'brave-search'] },
  { key: 'startpage', label: 'Startpage', category: 'search', domains: ['startpage.com'], tokens: ['startpage'] },
  { key: 'qwant', label: 'Qwant', category: 'search', domains: ['qwant.com'], tokens: ['qwant'] },
  { key: 'naver', label: 'Naver', category: 'search', domains: ['search.naver.com', 'naver.com'], tokens: ['naver'] },
  { key: 'seznam', label: 'Seznam', category: 'search', domains: ['seznam.cz'], tokens: ['seznam'] },

  // ---- Social networks & messengers ----
  { key: 'instagram', label: 'Instagram', category: 'social', domains: ['instagram.com', 'instagr.am'], tokens: ['instagram', 'ig', 'insta', 'instagram_bio', 'instagram-story'] },
  { key: 'facebook', label: 'Facebook', category: 'social', domains: ['facebook.com', 'fb.me', 'fb.com', 'messenger.com'], tokens: ['facebook', 'fb', 'facebook_ads', 'messenger', 'meta-ads'] },
  { key: 'x', label: 'X (Twitter)', category: 'social', domains: ['twitter.com', 't.co', 'x.com'], tokens: ['twitter', 'x', 'x-twitter', 'twitter-ads'] },
  { key: 'linkedin', label: 'LinkedIn', category: 'social', domains: ['linkedin.com', 'lnkd.in'], tokens: ['linkedin', 'linkedin_ads'] },
  { key: 'tiktok', label: 'TikTok', category: 'social', domains: ['tiktok.com', 'vm.tiktok.com'], tokens: ['tiktok', 'tt'] },
  { key: 'pinterest', label: 'Pinterest', category: 'social', domains: ['pinterest.com', 'pin.it'], tokens: ['pinterest'] },
  { key: 'reddit', label: 'Reddit', category: 'social', domains: ['reddit.com', 'redd.it'], tokens: ['reddit'] },
  { key: 'threads', label: 'Threads', category: 'social', domains: ['threads.net', 'threads.com'], tokens: ['threads'] },
  { key: 'telegram', label: 'Telegram', category: 'social', domains: ['telegram.org', 'telegram.me', 't.me', 'web.telegram.org'], tokens: ['telegram', 'tg'] },
  { key: 'whatsapp', label: 'WhatsApp', category: 'social', domains: ['wa.me', 'whatsapp.com', 'web.whatsapp.com'], tokens: ['whatsapp', 'wa'] },
  { key: 'discord', label: 'Discord', category: 'social', domains: ['discord.com', 'discord.gg', 'discordapp.com'], tokens: ['discord'] },
  { key: 'snapchat', label: 'Snapchat', category: 'social', domains: ['snapchat.com'], tokens: ['snapchat'] },

  // ---- Video platforms ----
  { key: 'youtube', label: 'YouTube', category: 'video', domains: ['youtube.com', 'youtu.be', 'm.youtube.com'], tokens: ['youtube', 'yt'] },
  { key: 'vimeo', label: 'Vimeo', category: 'video', domains: ['vimeo.com'], tokens: ['vimeo'] },
  { key: 'twitch', label: 'Twitch', category: 'video', domains: ['twitch.tv'], tokens: ['twitch'] },

  // ---- AI assistants ----
  { key: 'chatgpt', label: 'ChatGPT', category: 'ai', domains: ['chatgpt.com', 'chat.openai.com', 'openai.com'], tokens: ['chatgpt', 'openai', 'openai-chatgpt'] },
  { key: 'perplexity', label: 'Perplexity', category: 'ai', domains: ['perplexity.ai'], tokens: ['perplexity', 'perplexity-ai'] },
  { key: 'claude', label: 'Claude', category: 'ai', domains: ['claude.ai'], tokens: ['claude', 'anthropic'] },
  { key: 'gemini', label: 'Gemini', category: 'ai', domains: ['gemini.google.com', 'bard.google.com'], tokens: ['gemini', 'google-gemini', 'bard'] },
  { key: 'copilot', label: 'Copilot', category: 'ai', domains: ['copilot.microsoft.com'], tokens: ['copilot', 'microsoft-copilot'] },
  { key: 'you', label: 'You.com', category: 'ai', domains: ['you.com'], tokens: ['you', 'you.com'] },
  { key: 'phind', label: 'Phind', category: 'ai', domains: ['phind.com'], tokens: ['phind'] },

  // ---- Email & newsletters ----
  { key: 'gmail', label: 'Gmail', category: 'email', domains: ['mail.google.com'], tokens: ['gmail'] },
  { key: 'outlook', label: 'Outlook', category: 'email', domains: ['outlook.live.com', 'outlook.office.com', 'outlook.com', 'mail.outlook.com'], tokens: ['outlook'] },
  { key: 'substack', label: 'Substack', category: 'email', domains: ['substack.com'], tokens: ['substack'] },
  { key: 'mailchimp', label: 'Mailchimp', category: 'email', domains: ['mailchimp.com', 'list-manage.com'], tokens: ['mailchimp'] },
  { key: 'convertkit', label: 'Kit (ConvertKit)', category: 'email', domains: ['convertkit.com'], tokens: ['convertkit', 'kit'] },

  // ---- Developer & communities ----
  { key: 'github', label: 'GitHub', category: 'developer', domains: ['github.com'], tokens: ['github', 'gh'] },
  { key: 'devto', label: 'DEV Community', category: 'developer', domains: ['dev.to'], tokens: ['devto', 'dev.to', 'dev'] },
  { key: 'hashnode', label: 'Hashnode', category: 'developer', domains: ['hashnode.dev', 'hashnode.com'], tokens: ['hashnode'] },
  { key: 'stackoverflow', label: 'Stack Overflow', category: 'developer', domains: ['stackoverflow.com'], tokens: ['stackoverflow', 'stack-overflow'] },
  { key: 'hackernews', label: 'Hacker News', category: 'referral', domains: ['news.ycombinator.com', 'ycombinator.com'], tokens: ['hackernews', 'hacker-news', 'hn', 'ycombinator'] },
  { key: 'medium', label: 'Medium', category: 'referral', domains: ['medium.com'], tokens: ['medium'] },
  { key: 'producthunt', label: 'Product Hunt', category: 'referral', domains: ['producthunt.com'], tokens: ['producthunt', 'product-hunt', 'ph'] },
  { key: 'notion', label: 'Notion', category: 'referral', domains: ['notion.so', 'notion.site'], tokens: ['notion'] },
];

const GENERIC_SOURCES: Record<string, { label: string; category: SourceCategory }> = {
  newsletter: { label: 'Newsletter', category: 'email' },
  email: { label: 'Email', category: 'email' },
  mail: { label: 'Email', category: 'email' },
  rss: { label: 'RSS', category: 'referral' },
  bio: { label: 'Link in bio', category: 'social' },
  qr: { label: 'QR code', category: 'referral' },
  resume: { label: 'Resume / CV', category: 'referral' },
  portfolio: { label: 'Portfolio', category: 'referral' },
};

function normalizeHost(value: string): string {
  const raw = value.trim().toLowerCase();
  if (!raw) return '';
  try {
    const url = new URL(raw.includes('://') ? raw : 'https://' + raw);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return raw.replace(/^[a-z]+:\/\//, '').split('/')[0].split(':')[0].replace(/^www\./, '');
  }
}

function ruleMatchesHost(rule: Rule, host: string): boolean {
  if (rule.googleHost && /^google\.[a-z.]+$/.test(host)) return true;
  return (rule.domains ?? []).some((d) => host === d || host.endsWith('.' + d));
}

function ruleMatchesToken(rule: Rule, token: string): boolean {
  return (rule.tokens ?? []).some((t) => token === t || token.replace(/[\s.]+/g, '-') === t);
}

function mediumToCategory(medium: string): SourceCategory | null {
  const m = medium.toLowerCase().trim();
  if (!m) return null;
  if (/email|newsletter|mail/.test(m)) return 'email';
  if (/cpc|ppc|paid|display|banner|ads|adwords|retarget/.test(m)) return 'paid';
  if (/social/.test(m)) return 'social';
  if (/video/.test(m)) return 'video';
  if (/organic|search/.test(m)) return 'search';
  if (/affiliate|referral|partner|community/.test(m)) return 'referral';
  return 'campaign';
}

export function slugifyToken(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'campaign';
}

function prettify(raw: string): string {
  return raw.trim().replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 40);
}

const DIRECT: SourceInfo = { key: 'direct', label: 'Direct', category: 'direct' };

export interface ClassifyInput {
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  siteHost?: string;
}

/** Resolve a visit's traffic source from UTM params first, then referrer, else direct. */
export function classifySource(input: ClassifyInput): SourceInfo {
  const utmSource = (input.utmSource ?? '').trim().toLowerCase();
  const utmMedium = (input.utmMedium ?? '').trim().toLowerCase();
  const host = normalizeHost(input.referrer ?? '');
  const siteHost = normalizeHost(input.siteHost ?? '');

  if (utmSource) {
    const rule = RULES.find((r) => ruleMatchesToken(r, utmSource) || ruleMatchesHost(r, normalizeHost(utmSource)));
    if (rule) return { key: rule.key, label: rule.label, category: rule.category };
    const generic = GENERIC_SOURCES[utmSource];
    if (generic) return { key: slugifyToken(utmSource), label: generic.label, category: generic.category };
    return {
      key: slugifyToken(utmSource),
      label: prettify(utmSource),
      category: mediumToCategory(utmMedium) ?? 'campaign',
    };
  }

  if (host) {
    if (siteHost && host === siteHost) return DIRECT;
    const rule = RULES.find((r) => ruleMatchesHost(r, host));
    if (rule) return { key: rule.key, label: rule.label, category: rule.category };
    return { key: host, label: host, category: mediumToCategory(utmMedium) ?? 'referral' };
  }

  return DIRECT;
}

/** Turn an ISO-3166 alpha-2 country code into a flag emoji. */
export function flagEmoji(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return '🌐';
  return String.fromCodePoint(...code.toUpperCase().split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export const CATEGORY_META: Record<string, { label: string; color: string }> = {
  search: { label: 'Search', color: '#4285F4' },
  social: { label: 'Social', color: '#E4405F' },
  video: { label: 'Video', color: '#FF0033' },
  ai: { label: 'AI assistant', color: '#10A37F' },
  email: { label: 'Email', color: '#A78BFA' },
  developer: { label: 'Developer', color: '#94A3B8' },
  referral: { label: 'Referral', color: '#F59E0B' },
  paid: { label: 'Paid ads', color: '#F472B6' },
  campaign: { label: 'Campaign', color: '#FB923C' },
  direct: { label: 'Direct', color: '#8B93A7' },
};

const SOURCE_COLORS: Record<string, string> = {
  direct: '#8B93A7', google: '#4285F4', bing: '#00A4EF', yahoo: '#7B0099', duckduckgo: '#DE5833',
  yandex: '#FC3F1D', baidu: '#2932E1', ecosia: '#20A85A', brave: '#FB542B', startpage: '#6573FF',
  qwant: '#5C97FF', naver: '#03C75A', seznam: '#CC0000',
  instagram: '#E4405F', facebook: '#1877F2', x: '#94A3B8', linkedin: '#0A66C2', tiktok: '#25F4EE',
  pinterest: '#E60023', reddit: '#FF4500', threads: '#A1A1AA', telegram: '#2AABEE', whatsapp: '#25D366',
  discord: '#5865F2', snapchat: '#FFE100',
  youtube: '#FF0033', vimeo: '#1AB7EA', twitch: '#9146FF',
  chatgpt: '#10A37F', perplexity: '#20808D', claude: '#D97757', gemini: '#8E7CFF', copilot: '#2563EB',
  you: '#7C3AED', phind: '#22C55E',
  gmail: '#EA4335', outlook: '#0078D4', substack: '#FF6719', mailchimp: '#FFE01B', convertkit: '#FB6970',
  newsletter: '#A78BFA', email: '#A78BFA',
  github: '#8B949E', devto: '#A1A1AA', hashnode: '#2962FF', stackoverflow: '#F48024',
  hackernews: '#FF6600', medium: '#A1A1AA', producthunt: '#DA552F', notion: '#CBD5E1',
};

const PALETTE = ['#6366F1', '#22D3EE', '#F472B6', '#F59E0B', '#34D399', '#A78BFA', '#FB7185', '#38BDF8'];

export function sourceColor(key: string, category?: string): string {
  if (SOURCE_COLORS[key]) return SOURCE_COLORS[key];
  if (category && CATEGORY_META[category]) return CATEGORY_META[category].color;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

