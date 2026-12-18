import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

/**
 * SQLite data layer (better-sqlite3, synchronous = perfect for App Router server reads).
 * Schema lives in initDb(); `npm run db:seed` (scripts/seed.mjs) inserts sample content.
 * If the DB is empty at runtime we auto-seed so the site works out of the box.
 */
export interface Project { id: number; title: string; titleFa: string; description: string; descriptionFa: string; tags: string; gradient: string; link: string; year: number; featured: number; }
export interface Skill { id: number; name: string; category: string; level: number; }
export interface ExperienceItem { id: number; role: string; roleFa: string; company: string; period: string; periodFa: string; description: string; descriptionFa: string; sort: number; }
export interface Testimonial { id: number; quote: string; quoteFa: string; author: string; authorFa: string; role: string; roleFa: string; }
export interface BlogPost { id: number; slug: string; title: string; titleFa: string; excerpt: string; excerptFa: string; content: string; contentFa: string; tags: string; publishedAt: string; readingMins: number; }
export interface ContactMessage { id: number; name: string; email: string; subject: string | null; message: string; createdAt: string; read: number; }

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'portfolio.db');

let db: Database.Database | undefined;
function getDb(): Database.Database {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  initDb(db);
  ensureSeeded(db);
  return db;
}

export function initDb(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, titleFa TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL, descriptionFa TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '',
      gradient TEXT NOT NULL DEFAULT 'indigo', link TEXT NOT NULL DEFAULT '#', year INTEGER NOT NULL DEFAULT 2024, featured INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS skills (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 90);
    CREATE TABLE IF NOT EXISTS experience (
      id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, roleFa TEXT NOT NULL DEFAULT '', company TEXT NOT NULL,
      period TEXT NOT NULL, periodFa TEXT NOT NULL DEFAULT '', description TEXT NOT NULL, descriptionFa TEXT NOT NULL DEFAULT '', sort INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT, quote TEXT NOT NULL, quoteFa TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL, authorFa TEXT NOT NULL DEFAULT '', role TEXT NOT NULL, roleFa TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, titleFa TEXT NOT NULL DEFAULT '',
      excerpt TEXT NOT NULL, excerptFa TEXT NOT NULL DEFAULT '', content TEXT NOT NULL, contentFa TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '', publishedAt TEXT NOT NULL, readingMins INTEGER NOT NULL DEFAULT 5);
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT,
      message TEXT NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')), read INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_id TEXT NOT NULL, session_id TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL DEFAULT '/', title TEXT NOT NULL DEFAULT '', referrer TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'direct', source_label TEXT NOT NULL DEFAULT 'Direct', source_category TEXT NOT NULL DEFAULT 'direct',
      utm_source TEXT NOT NULL DEFAULT '', utm_medium TEXT NOT NULL DEFAULT '', utm_campaign TEXT NOT NULL DEFAULT '',
      utm_content TEXT NOT NULL DEFAULT '', utm_term TEXT NOT NULL DEFAULT '',
      country_code TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '', timezone TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT '',
      device TEXT NOT NULL DEFAULT 'desktop', browser TEXT NOT NULL DEFAULT '', os TEXT NOT NULL DEFAULT '',
      screen TEXT NOT NULL DEFAULT '', ip_hash TEXT NOT NULL DEFAULT '',
      is_bot INTEGER NOT NULL DEFAULT 0, duration_ms INTEGER NOT NULL DEFAULT 0, scroll_depth INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL, created_ts INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_visits_created ON visits(created_ts);
    CREATE INDEX IF NOT EXISTS idx_visits_session ON visits(session_id);
    CREATE INDEX IF NOT EXISTS idx_visits_source ON visits(source);
    CREATE INDEX IF NOT EXISTS idx_visits_country ON visits(country_code);
    CREATE TABLE IF NOT EXISTS geo_cache (
      ip_hash TEXT PRIMARY KEY, country_code TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL);
  `);
}

function ensureSeeded(d: Database.Database) {
  const { c } = d.prepare('SELECT COUNT(*) AS c FROM projects').get() as { c: number };
  if (c > 0) return;
  const insP = d.prepare('INSERT INTO projects (title,titleFa,description,descriptionFa,tags,gradient,link,year,featured) VALUES (?,?,?,?,?,?,?,?,1)');
  SEED_PROJECTS.forEach((p) => insP.run(p.title, p.titleFa, p.description, p.descriptionFa, p.tags, p.gradient, p.link, p.year));
  const insS = d.prepare('INSERT INTO skills (name,category,level) VALUES (?,?,?)');
  SEED_SKILLS.forEach((s) => insS.run(s.name, s.category, s.level));
  const insE = d.prepare('INSERT INTO experience (role,roleFa,company,period,periodFa,description,descriptionFa,sort) VALUES (?,?,?,?,?,?,?,?)');
  SEED_EXPERIENCE.forEach((e, i) => insE.run(e.role, e.roleFa, e.company, e.period, e.periodFa, e.description, e.descriptionFa, i));
  const insT = d.prepare('INSERT INTO testimonials (quote,quoteFa,author,authorFa,role,roleFa) VALUES (?,?,?,?,?,?)');
  SEED_TESTIMONIALS.forEach((t) => insT.run(t.quote, t.quoteFa, t.author, t.authorFa, t.role, t.roleFa));
  const insB = d.prepare('INSERT INTO blog_posts (slug,title,titleFa,excerpt,excerptFa,content,contentFa,tags,publishedAt,readingMins) VALUES (?,?,?,?,?,?,?,?,?,?)');
  SEED_POSTS.forEach((b) => insB.run(b.slug, b.title, b.titleFa, b.excerpt, b.excerptFa, b.content, b.contentFa, b.tags, b.publishedAt, b.readingMins));
  d.prepare('INSERT OR REPLACE INTO site_settings (key,value) VALUES (?,?)').run('name', 'Amanj Moezzi');
}

export const getProjects = () => getDb().prepare('SELECT * FROM projects ORDER BY year DESC, id ASC').all() as unknown as Project[];
export const getSkills = () => getDb().prepare('SELECT * FROM skills ORDER BY category, level DESC').all() as unknown as Skill[];
export const getExperience = () => getDb().prepare('SELECT * FROM experience ORDER BY sort ASC').all() as unknown as ExperienceItem[];
export const getTestimonials = () => getDb().prepare('SELECT * FROM testimonials').all() as unknown as Testimonial[];
export const getPosts = () => getDb().prepare('SELECT * FROM blog_posts ORDER BY publishedAt DESC').all() as unknown as BlogPost[];
export const getPost = (slug: string) => (getDb().prepare('SELECT * FROM blog_posts WHERE slug = ?').get(slug) as BlogPost | undefined);
export const getMessages = () => getDb().prepare('SELECT * FROM contact_messages ORDER BY createdAt DESC').all() as unknown as ContactMessage[];
export function createMessage(name: string, email: string, subject: string | undefined, message: string) {
  return getDb().prepare('INSERT INTO contact_messages (name,email,subject,message) VALUES (?,?,?,?)').run(name, email, subject ?? null, message);
}
export function updateProject(id: number, p: Partial<Project>) {
  const cols = Object.keys(p).filter((k) => ['title', 'titleFa', 'description', 'descriptionFa', 'tags', 'gradient', 'link', 'year', 'featured'].includes(k));
  if (!cols.length) return;
  getDb().prepare(`UPDATE projects SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`).run(...cols.map((c) => (p as never)[c]), id);
}
export function createProject(p: Partial<Project>) {
  const r = getDb().prepare(
    'INSERT INTO projects (title,titleFa,description,descriptionFa,tags,gradient,link,year,featured) VALUES (?,?,?,?,?,?,?,?,?)'
  ).run(p.title ?? '', p.titleFa ?? '', p.description ?? '', p.descriptionFa ?? '', p.tags ?? '', p.gradient ?? 'indigo', p.link ?? '#', p.year ?? 2024, p.featured ?? 0);
  return Number(r.lastInsertRowid);
}
export const deleteProject = (id: number) => { getDb().prepare('DELETE FROM projects WHERE id = ?').run(id); };

/* Skills */
export function createSkill(s: Partial<Skill>) {
  const r = getDb().prepare('INSERT INTO skills (name,category,level) VALUES (?,?,?)').run(s.name ?? '', s.category ?? '', s.level ?? 90);
  return Number(r.lastInsertRowid);
}
export function updateSkill(id: number, s: Partial<Skill>) {
  const cols = Object.keys(s).filter((k) => ['name', 'category', 'level'].includes(k));
  if (!cols.length) return;
  getDb().prepare(`UPDATE skills SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`).run(...cols.map((c) => (s as never)[c]), id);
}
export const deleteSkill = (id: number) => { getDb().prepare('DELETE FROM skills WHERE id = ?').run(id); };

/* Experience */
export function createExperience(e: Partial<ExperienceItem>) {
  const r = getDb().prepare(
    'INSERT INTO experience (role,roleFa,company,period,periodFa,description,descriptionFa,sort) VALUES (?,?,?,?,?,?,?,?)'
  ).run(e.role ?? '', e.roleFa ?? '', e.company ?? '', e.period ?? '', e.periodFa ?? '', e.description ?? '', e.descriptionFa ?? '', e.sort ?? 0);
  return Number(r.lastInsertRowid);
}
export function updateExperience(id: number, e: Partial<ExperienceItem>) {
  const cols = Object.keys(e).filter((k) => ['role', 'roleFa', 'company', 'period', 'periodFa', 'description', 'descriptionFa', 'sort'].includes(k));
  if (!cols.length) return;
  getDb().prepare(`UPDATE experience SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`).run(...cols.map((c) => (e as never)[c]), id);
}
export const deleteExperience = (id: number) => { getDb().prepare('DELETE FROM experience WHERE id = ?').run(id); };

/* Testimonials */
export function createTestimonial(t: Partial<Testimonial>) {
  const r = getDb().prepare('INSERT INTO testimonials (quote,quoteFa,author,authorFa,role,roleFa) VALUES (?,?,?,?,?,?)')
    .run(t.quote ?? '', t.quoteFa ?? '', t.author ?? '', t.authorFa ?? '', t.role ?? '', t.roleFa ?? '');
  return Number(r.lastInsertRowid);
}
export function updateTestimonial(id: number, t: Partial<Testimonial>) {
  const cols = Object.keys(t).filter((k) => ['quote', 'quoteFa', 'author', 'authorFa', 'role', 'roleFa'].includes(k));
  if (!cols.length) return;
  getDb().prepare(`UPDATE testimonials SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`).run(...cols.map((c) => (t as never)[c]), id);
}
export const deleteTestimonial = (id: number) => { getDb().prepare('DELETE FROM testimonials WHERE id = ?').run(id); };

/* Blog posts */
export function createPost(b: Partial<BlogPost>) {
  const r = getDb().prepare(
    'INSERT INTO blog_posts (slug,title,titleFa,excerpt,excerptFa,content,contentFa,tags,publishedAt,readingMins) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).run(b.slug ?? '', b.title ?? '', b.titleFa ?? '', b.excerpt ?? '', b.excerptFa ?? '', b.content ?? '', b.contentFa ?? '', b.tags ?? '', b.publishedAt ?? new Date().toISOString().slice(0, 10), b.readingMins ?? 5);
  return Number(r.lastInsertRowid);
}
export function updatePost(id: number, b: Partial<BlogPost>) {
  const cols = Object.keys(b).filter((k) => ['slug', 'title', 'titleFa', 'excerpt', 'excerptFa', 'content', 'contentFa', 'tags', 'publishedAt', 'readingMins'].includes(k));
  if (!cols.length) return;
  getDb().prepare(`UPDATE blog_posts SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`).run(...cols.map((c) => (b as never)[c]), id);
}
export const deletePost = (id: number) => { getDb().prepare('DELETE FROM blog_posts WHERE id = ?').run(id); };

/* Messages */
export function setMessageRead(id: number, read: boolean) {
  getDb().prepare('UPDATE contact_messages SET read = ? WHERE id = ?').run(read ? 1 : 0, id);
}
export const deleteMessage = (id: number) => { getDb().prepare('DELETE FROM contact_messages WHERE id = ?').run(id); };

/* Settings */
export function getSettings(): Record<string, string> {
  const rows = getDb().prepare('SELECT key, value FROM site_settings').all() as { key: string; value: string }[];
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
export function setSettings(values: Record<string, string>) {
  const stmt = getDb().prepare('INSERT OR REPLACE INTO site_settings (key,value) VALUES (?,?)');
  Object.entries(values).forEach(([k, v]) => stmt.run(k, v));
}

/* ---------------- Analytics (visits) ---------------- */
export interface VisitRow {
  id: number; visitorId: string; sessionId: string; path: string; title: string; referrer: string;
  source: string; sourceLabel: string; sourceCategory: string;
  utmSource: string; utmMedium: string; utmCampaign: string; utmContent: string; utmTerm: string;
  countryCode: string; country: string; region: string; city: string; timezone: string; language: string;
  device: string; browser: string; os: string; screen: string; ipHash: string;
  isBot: number; durationMs: number; scrollDepth: number; createdAt: string; createdTs: number;
}
export type VisitInput = Omit<VisitRow, 'id' | 'createdAt' | 'createdTs'>;

const VISIT_COLS = `id, visitor_id AS visitorId, session_id AS sessionId, path, title, referrer,
  source, source_label AS sourceLabel, source_category AS sourceCategory,
  utm_source AS utmSource, utm_medium AS utmMedium, utm_campaign AS utmCampaign, utm_content AS utmContent, utm_term AS utmTerm,
  country_code AS countryCode, country, region, city, timezone, language,
  device, browser, os, screen, ip_hash AS ipHash, is_bot AS isBot,
  duration_ms AS durationMs, scroll_depth AS scrollDepth, created_at AS createdAt, created_ts AS createdTs`;

export function insertVisit(v: VisitInput): number {
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const r = getDb().prepare(`INSERT INTO visits
    (visitor_id, session_id, path, title, referrer, source, source_label, source_category,
     utm_source, utm_medium, utm_campaign, utm_content, utm_term,
     country_code, country, region, city, timezone, language, device, browser, os, screen, ip_hash,
     is_bot, duration_ms, scroll_depth, created_at, created_ts)
    VALUES (@visitorId, @sessionId, @path, @title, @referrer, @source, @sourceLabel, @sourceCategory,
     @utmSource, @utmMedium, @utmCampaign, @utmContent, @utmTerm,
     @countryCode, @country, @region, @city, @timezone, @language, @device, @browser, @os, @screen, @ipHash,
     @isBot, @durationMs, @scrollDepth, @createdAt, @createdTs)`).run({ ...v, createdAt, createdTs: now });
  return Number(r.lastInsertRowid);
}

export function getFirstVisitBySession(sessionId: string): VisitRow | undefined {
  return getDb().prepare(`SELECT ${VISIT_COLS} FROM visits WHERE session_id = ? AND is_bot = 0 ORDER BY id ASC LIMIT 1`).get(sessionId) as unknown as VisitRow | undefined;
}
export function getVisitsSince(ts: number): VisitRow[] {
  return getDb().prepare(`SELECT ${VISIT_COLS} FROM visits WHERE is_bot = 0 AND created_ts >= ? ORDER BY id DESC`).all(ts) as unknown as VisitRow[];
}
export function countBotsSince(ts: number): number {
  return (getDb().prepare('SELECT COUNT(*) AS c FROM visits WHERE is_bot = 1 AND created_ts >= ?').get(ts) as { c: number }).c;
}
export function countLiveVisitors(sinceTs: number): number {
  return (getDb().prepare('SELECT COUNT(DISTINCT visitor_id) AS c FROM visits WHERE is_bot = 0 AND created_ts >= ?').get(sinceTs) as { c: number }).c;
}
export function updateVisitEngagement(sessionId: string, path: string, durationMs: number, scrollDepth: number) {
  const row = getDb().prepare('SELECT id FROM visits WHERE session_id = ? AND path = ? ORDER BY id DESC LIMIT 1').get(sessionId, path) as { id: number } | undefined;
  if (!row) return;
  getDb().prepare('UPDATE visits SET duration_ms = MAX(duration_ms, ?), scroll_depth = MAX(scroll_depth, ?) WHERE id = ?')
    .run(Math.max(0, Math.round(durationMs)), Math.max(0, Math.min(100, Math.round(scrollDepth))), row.id);
}
export function getGeoCache(ipHash: string): { country_code: string; country: string; region: string; city: string } | undefined {
  return getDb().prepare('SELECT country_code, country, region, city FROM geo_cache WHERE ip_hash = ?').get(ipHash) as { country_code: string; country: string; region: string; city: string } | undefined;
}
export function setGeoCache(ipHash: string, g: { country_code: string; country: string; region: string; city: string }) {
  getDb().prepare('INSERT OR REPLACE INTO geo_cache (ip_hash, country_code, country, region, city, updated_at) VALUES (?,?,?,?,?,?)')
    .run(ipHash, g.country_code, g.country, g.region, g.city, Date.now());
}
export function clearAnalytics() {
  getDb().prepare('DELETE FROM visits').run();
  getDb().prepare('DELETE FROM geo_cache').run();
}

/* ---------------- Seed content (mirror in scripts/seed.mjs) ---------------- */
export const SEED_PROJECTS = [
  { title: 'PulseGrid', titleFa: 'پالس‌گرید', description: 'Real-time observability platform streaming 2M events/sec through a Node.js + Redis Streams pipeline with live dashboards.', descriptionFa: 'پلتفرم مانیتورینگ بلادرنگ که دو میلیون رویداد در ثانیه را از طریق پایپ‌لاین Node.js و Redis Streams پردازش می‌کند.', tags: 'Node.js,Redis,WebSockets,MongoDB', gradient: 'indigo', link: '#', year: 2025 },
  { title: 'NexaPay Core', titleFa: 'نکساپی کور', description: 'Payment orchestration engine powering 40k daily transactions — idempotent APIs, double-entry ledger, and automated reconciliation.', descriptionFa: 'موتور ارکستراسیون پرداخت با ۴۰ هزار تراکنش روزانه، APIهای idempotent، دفتر کل دوطرفه و تسویه خودکار.', tags: 'Express,MongoDB,Stripe,Kafka', gradient: 'violet', link: '#', year: 2024 },
  { title: 'Atlas Commerce', titleFa: 'اطلس کامرس', description: 'Headless e-commerce backend for 300+ stores: product catalog, pricing rules engine and edge-cached storefront APIs.', descriptionFa: 'بک‌اند هدلس ای‌کامرس برای بیش از ۳۰۰ فروشگاه؛ کاتالوگ محصول، موتور قوانین قیمت‌گذاری و API کش‌شده در لبه.', tags: 'TypeScript,Fastify,MongoDB,CDN', gradient: 'cyan', link: '#', year: 2024 },
  { title: 'Sentra Auth', titleFa: 'سنترا آث', description: 'Zero-trust identity service with rotating refresh tokens, device fingerprinting and anomaly-based fraud signals.', descriptionFa: 'سرویس احراز هویت zero-trust با توکن‌های چرخان، اثر انگشت دستگاه و سیگنال‌های تشخیص تقلب.', tags: 'Node.js,JWT,Redis,Security', gradient: 'rose', link: '#', year: 2023 },
  { title: 'Orbit Chat', titleFa: 'اوربیت چت', description: 'Multi-tenant chat backend serving 800k MAU: sharded Mongo clusters, presence service and full-text search.', descriptionFa: 'بک‌اند چت چندمستاجره برای ۸۰۰ هزار کاربر ماهانه؛ کلاسترهای شاردشده MongoDB و جستجوی تمام‌متن.', tags: 'Socket.io,MongoDB,Elasticsearch', gradient: 'amber', link: '#', year: 2023 },
  { title: 'Forge CMS', titleFa: 'فورج سی‌ام‌اس', description: 'API-first CMS with schema builder, role-based access and webhook delivery — used by 120+ editorial teams.', descriptionFa: 'سیستم مدیریت محتوای API-first با سازنده اسکیما، دسترسی نقش‌محور و وب‌هوک؛ مورد استفاده ۱۲۰ تیم تحریریه.', tags: 'Express,Mongoose,GraphQL,S3', gradient: 'emerald', link: '#', year: 2022 },
];
export const SEED_SKILLS = [
  { name: 'Node.js', category: 'Backend', level: 97 }, { name: 'TypeScript', category: 'Backend', level: 95 },
  { name: 'Express / Fastify', category: 'Backend', level: 94 }, { name: 'MongoDB', category: 'Data', level: 92 },
  { name: 'Redis', category: 'Data', level: 90 }, { name: 'PostgreSQL', category: 'Data', level: 84 },
  { name: 'System Architecture', category: 'Architecture', level: 93 }, { name: 'Event-Driven Design', category: 'Architecture', level: 91 },
  { name: 'Docker & CI/CD', category: 'DevOps', level: 88 }, { name: 'AWS / Cloudflare', category: 'DevOps', level: 85 },
  { name: 'Kafka / Queues', category: 'Architecture', level: 86 }, { name: 'API Security', category: 'Backend', level: 90 },
];
export const SEED_EXPERIENCE = [
  { role: 'Senior Backend Engineer', roleFa: 'مهندس ارشد بک‌اند', company: 'NexaPay', period: '2023 — Present', periodFa: '۱۴۰۲ — اکنون', description: 'Leading the payment core team. Re-architected settlement pipeline cutting latency 58% and processing cost 34%.', descriptionFa: 'رهبری تیم هسته پرداخت؛ بازطراحی خط لوله تسویه با کاهش ۵۸ درصدی تأخیر و ۳۴ درصدی هزینه پردازش.' },
  { role: 'Backend Engineer', roleFa: 'مهندس بک‌اند', company: 'PulseGrid', period: '2021 — 2023', periodFa: '۱۴۰۰ — ۱۴۰۲', description: 'Built real-time ingestion at 2M events/sec; introduced Redis Streams and horizontal scaling across 14 nodes.', descriptionFa: 'ساخت اینجشن بلادرنگ با نرخ ۲ میلیون رویداد در ثانیه؛ پیاده‌سازی Redis Streams و مقیاس‌پذیری افقی روی ۱۴ نود.' },
  { role: 'Full-Stack Developer', roleFa: 'توسعه‌دهنده فول‌استک', company: 'Atlas Studio', period: '2019 — 2021', periodFa: '۱۳۹۸ — ۱۴۰۰', description: 'Shipped 20+ production APIs for commerce and media clients; owned CI/CD and infrastructure automation.', descriptionFa: 'تحویل بیش از ۲۰ API پروداکشن برای مشتریان تجاری و رسانه‌ای؛ مالکیت CI/CD و اتوماسیون زیرساخت.' },
  { role: 'Junior Developer', roleFa: 'توسعه‌دهنده جونیور', company: 'Freelance', period: '2017 — 2019', periodFa: '۱۳۹۶ — ۱۳۹۸', description: 'Started with Node.js and MongoDB, building blogs, dashboards and small business platforms end to end.', descriptionFa: 'شروع با Node.js و MongoDB؛ ساخت بلاگ، داشبورد و پلتفرم کسب‌وکار از ایده تا اجرا.' },
];
export const SEED_TESTIMONIALS = [
  { quote: 'Amanj rebuilt our payment core without a minute of downtime. The rare engineer who thinks in systems, not tickets.', quoteFa: 'آمانج هسته پرداخت ما را بدون حتی یک دقیقه قطعی بازسازی کرد؛ مهندسی کمیاب که به سیستم فکر می‌کند، نه تیکت.', author: 'Sara Lindqvist', authorFa: 'سارا لیندکویست', role: 'CTO, NexaPay', roleFa: 'مدیر فنی، نکساپی' },
  { quote: 'He turned our flaky monolith into services that scale themselves. Our infra incidents dropped by 70%.', quoteFa: 'او مونولیت ناپایدار ما را به سرویس‌هایی تبدیل کرد که خودشان مقیاس می‌گیرند. حوادث زیرساختی ما ۷۰٪ کم شد.', author: 'Daniel Osei', authorFa: 'دنیل اوسی', role: 'Head of Engineering, PulseGrid', roleFa: 'مدیر مهندسی، پالس‌گرید' },
  { quote: 'Calm under pressure, ruthless about code quality. Every review from Amanj makes the whole team better.', quoteFa: 'آرام زیر فشار، بی‌رحم نسبت به کیفیت کد. هر ریویوی آمانج کل تیم را بهتر می‌کند.', author: 'Mina Karimi', authorFa: 'مینا کریمی', role: 'Product Lead, Atlas', roleFa: 'مدیر محصول، اطلس' },
];
const post = (lang: 'en' | 'fa') => lang === 'en'
  ? '## Why architecture comes first\n\nMost backends don\'t fail from bad code — they fail from **bad boundaries**. When I start a Node.js system, I map the data flows and failure modes before writing a single route.\n\n### The three questions\n\n- What must never be lost? (durability)\n- What can be late? (consistency budget)\n- What can be recomputed? (caching policy)\n\n## Idempotency is a product feature\n\nRetries are inevitable. Design every mutating endpoint so a retry is a no-op: client-supplied keys, stored responses, atomic writes in MongoDB transactions.\n\n## Measure, then scale\n\nAdd tracing and structured logs from day one. The cheapest optimization is the one you can prove with a dashboard.'
  : '## چرا معماری در اولویت است\n\nبیشتر بک‌اندها از کد بد شکست نمی‌خورند؛ از **مرزهای بد** شکست می‌خورند. وقتی سیستم Node.js را شروع می‌کنم، قبل از نوشتن اولین روت، جریان داده و حالت‌های خرابی را نقشه‌برداری می‌کنم.\n\n### سه سؤال کلیدی\n\n- چه چیزی هرگز نباید گم شود؟ (دوام داده)\n- چه چیزی می‌تواند با تأخیر انجام شود؟ (بودجه سازگاری)\n- چه چیزی را می‌توان دوباره محاسبه کرد؟ (سیاست کش)\n\n## آی‌دمپوتنسی یک قابلیت محصول است\n\nریترای اجتناب‌ناپذیر است. هر اندپوینت تغییر‌دهنده را طوری طراحی کنید که اجرای دوباره‌اش بی‌اثر باشد: کلید سمت کلاینت، پاسخ ذخیره‌شده و تراکنش‌های اتمیک در MongoDB.\n\n## اول اندازه بگیر، بعد مقیاس بده\n\nاز روز اول تریسینگ و لاگ ساخت‌یافته اضافه کنید. ارزان‌ترین بهینه‌سازی، بهینه‌سازی‌ای است که با داشبورد ثابت شود.';
export const SEED_POSTS = [
  { slug: 'architecture-first-node', title: 'Architecture-First Node.js: Designing Backends That Survive Success', titleFa: 'Node.js با معماری در اولویت: طراحی بک‌اندهایی که دوام می‌آورند', excerpt: 'Boundaries, idempotency and consistency budgets — the mental model I use before writing a single route.', excerptFa: 'مرزها، آی‌دمپوتنسی و بودجه سازگاری؛ مدل ذهنی من قبل از نوشتن اولین روت.', content: post('en'), contentFa: post('fa'), tags: 'Architecture,Node.js,MongoDB', publishedAt: '2025-11-18', readingMins: 7 },
  { slug: 'mongo-at-scale', title: 'MongoDB at Scale: Sharding, Indexes and Other Realities', titleFa: 'مانگو‌دی‌بی در مقیاس بالا: شاردینگ، ایندکس و واقعیت‌های دیگر', excerpt: 'Lessons from sharding a chat backend to 800k monthly users without downtime.', excerptFa: 'درس‌هایی از شاردینگ بک‌اند چت برای ۸۰۰ هزار کاربر ماهانه، بدون قطعی.', content: post('en'), contentFa: post('fa'), tags: 'MongoDB,Performance', publishedAt: '2025-09-02', readingMins: 9 },
  { slug: 'events-not-monoliths', title: 'Events, Not Monoliths: Moving to Event-Driven Systems', titleFa: 'رویدادها، نه مونولیت‌ها: مهاجرت به سیستم‌های رویدادمحور', excerpt: 'How Redis Streams and Kafka patterns decoupled our payment pipeline — and removed a whole class of bugs.', excerptFa: 'چگونه الگوهای Redis Streams و Kafka خط لوله پرداخت ما را جدا کردند و یک دسته کامل باگ را حذف کردند.', content: post('en'), contentFa: post('fa'), tags: 'Kafka,Redis,Architecture', publishedAt: '2025-06-21', readingMins: 6 },
];
