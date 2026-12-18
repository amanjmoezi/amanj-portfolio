/**
 * Seed script — creates all tables and inserts realistic sample data.
 * Run: npm run db:seed   (the app also auto-seeds if the DB is empty)
 */
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'portfolio.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, titleFa TEXT NOT NULL DEFAULT '', description TEXT NOT NULL, descriptionFa TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '', gradient TEXT NOT NULL DEFAULT 'indigo', link TEXT NOT NULL DEFAULT '#', year INTEGER NOT NULL DEFAULT 2024, featured INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS skills (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 90);
CREATE TABLE IF NOT EXISTS experience (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, roleFa TEXT NOT NULL DEFAULT '', company TEXT NOT NULL, period TEXT NOT NULL, periodFa TEXT NOT NULL DEFAULT '', description TEXT NOT NULL, descriptionFa TEXT NOT NULL DEFAULT '', sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS testimonials (id INTEGER PRIMARY KEY AUTOINCREMENT, quote TEXT NOT NULL, quoteFa TEXT NOT NULL DEFAULT '', author TEXT NOT NULL, authorFa TEXT NOT NULL DEFAULT '', role TEXT NOT NULL, roleFa TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS blog_posts (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, titleFa TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL, excerptFa TEXT NOT NULL DEFAULT '', content TEXT NOT NULL, contentFa TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '', publishedAt TEXT NOT NULL, readingMins INTEGER NOT NULL DEFAULT 5);
CREATE TABLE IF NOT EXISTS contact_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT, message TEXT NOT NULL, createdAt TEXT NOT NULL DEFAULT (datetime('now')), read INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS visits (id INTEGER PRIMARY KEY AUTOINCREMENT, visitor_id TEXT NOT NULL, session_id TEXT NOT NULL DEFAULT '', path TEXT NOT NULL DEFAULT '/', title TEXT NOT NULL DEFAULT '', referrer TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT 'direct', source_label TEXT NOT NULL DEFAULT 'Direct', source_category TEXT NOT NULL DEFAULT 'direct', utm_source TEXT NOT NULL DEFAULT '', utm_medium TEXT NOT NULL DEFAULT '', utm_campaign TEXT NOT NULL DEFAULT '', utm_content TEXT NOT NULL DEFAULT '', utm_term TEXT NOT NULL DEFAULT '', country_code TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', timezone TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT 'desktop', browser TEXT NOT NULL DEFAULT '', os TEXT NOT NULL DEFAULT '', screen TEXT NOT NULL DEFAULT '', ip_hash TEXT NOT NULL DEFAULT '', is_bot INTEGER NOT NULL DEFAULT 0, duration_ms INTEGER NOT NULL DEFAULT 0, scroll_depth INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, created_ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_visits_created ON visits(created_ts);
CREATE INDEX IF NOT EXISTS idx_visits_session ON visits(session_id);
CREATE INDEX IF NOT EXISTS idx_visits_source ON visits(source);
CREATE INDEX IF NOT EXISTS idx_visits_country ON visits(country_code);
CREATE TABLE IF NOT EXISTS geo_cache (ip_hash TEXT PRIMARY KEY, country_code TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL);
`);

// Idempotent: only seed when empty
const count = db.prepare('SELECT COUNT(*) c FROM projects').get();
if (count.c === 0) {
  const P = [
    ['PulseGrid', 'پالس‌گرید', 'Real-time observability platform streaming 2M events/sec through a Node.js + Redis Streams pipeline with live dashboards.', 'پلتفرم مانیتورینگ بلادرنگ؛ دو میلیون رویداد در ثانیه از طریق Node.js و Redis Streams.', 'Node.js,Redis,WebSockets,MongoDB', 'indigo', '#', 2025],
    ['NexaPay Core', 'نکساپی کور', 'Payment orchestration engine powering 40k daily transactions — idempotent APIs and a double-entry ledger.', 'موتور پرداخت با ۴۰ هزار تراکنش روزانه، API آی‌دمپوتنت و دفتر کل دوطرفه.', 'Express,MongoDB,Stripe,Kafka', 'violet', '#', 2024],
    ['Atlas Commerce', 'اطلس کامرس', 'Headless e-commerce backend for 300+ stores with a pricing rules engine and edge-cached APIs.', 'بک‌اند هدلس ای‌کامرس برای ۳۰۰+ فروشگاه با موتور قیمت‌گذاری و API کش‌شده در لبه.', 'TypeScript,Fastify,MongoDB,CDN', 'cyan', '#', 2024],
    ['Sentra Auth', 'سنترا آث', 'Zero-trust identity service with rotating refresh tokens and device fingerprinting.', 'سرویس احراز هویت zero-trust با توکن چرخان و اثر انگشت دستگاه.', 'Node.js,JWT,Redis,Security', 'rose', '#', 2023],
    ['Orbit Chat', 'اوربیت چت', 'Multi-tenant chat backend for 800k MAU: sharded Mongo clusters and full-text search.', 'بک‌اند چت چندمستاجره برای ۸۰۰ هزار کاربر؛ کلاستر شاردشده MongoDB.', 'Socket.io,MongoDB,Elasticsearch', 'amber', '#', 2023],
    ['Forge CMS', 'فورج سی‌ام‌اس', 'API-first CMS with schema builder, RBAC and webhook delivery for 120+ teams.', 'سی‌ام‌اس API-first با سازنده اسکیما و دسترسی نقش‌محور برای ۱۲۰+ تیم.', 'Express,Mongoose,GraphQL,S3', 'emerald', '#', 2022],
  ];
  const insP = db.prepare('INSERT INTO projects (title,titleFa,description,descriptionFa,tags,gradient,link,year,featured) VALUES (?,?,?,?,?,?,?,?,1)');
  P.forEach((r) => insP.run(...r));

  const insS = db.prepare('INSERT INTO skills (name,category,level) VALUES (?,?,?)');
  [['Node.js', 'Backend', 97], ['TypeScript', 'Backend', 95], ['Express / Fastify', 'Backend', 94], ['MongoDB', 'Data', 92], ['Redis', 'Data', 90], ['PostgreSQL', 'Data', 84], ['System Architecture', 'Architecture', 93], ['Event-Driven Design', 'Architecture', 91], ['Kafka / Queues', 'Architecture', 86], ['Docker & CI/CD', 'DevOps', 88], ['AWS / Cloudflare', 'DevOps', 85], ['API Security', 'Backend', 90]].forEach((r) => insS.run(...r));

  const insE = db.prepare('INSERT INTO experience (role,roleFa,company,period,periodFa,description,descriptionFa,sort) VALUES (?,?,?,?,?,?,?,?)');
  [
    ['Senior Backend Engineer', 'مهندس ارشد بک‌اند', 'NexaPay', '2023 — Present', '۱۴۰۲ — اکنون', 'Leading the payment core team. Re-architected settlement pipeline cutting latency 58%.', 'رهبری تیم هسته پرداخت؛ بازطراحی خط لوله تسویه با کاهش ۵۸ درصدی تأخیر.', 0],
    ['Backend Engineer', 'مهندس بک‌اند', 'PulseGrid', '2021 — 2023', '۱۴۰۰ — ۱۴۰۲', 'Built real-time ingestion at 2M events/sec with Redis Streams across 14 nodes.', 'اینجشن بلادرنگ با ۲ میلیون رویداد در ثانیه روی ۱۴ نود.', 1],
    ['Full-Stack Developer', 'توسعه‌دهنده فول‌استک', 'Atlas Studio', '2019 — 2021', '۱۳۹۸ — ۱۴۰۰', 'Shipped 20+ production APIs; owned CI/CD and infra automation.', 'تحویل ۲۰+ API پروداکشن؛ مالکیت CI/CD و زیرساخت.', 2],
    ['Junior Developer', 'توسعه‌دهنده جونیور', 'Freelance', '2017 — 2019', '۱۳۹۶ — ۱۳۹۸', 'Started with Node.js and MongoDB building products end to end.', 'شروع با Node.js و MongoDB؛ ساخت محصول از ایده تا اجرا.', 3],
  ].forEach((r) => insE.run(...r));

  const insT = db.prepare('INSERT INTO testimonials (quote,quoteFa,author,authorFa,role,roleFa) VALUES (?,?,?,?,?,?)');
  [
    ['Amanj rebuilt our payment core without a minute of downtime. He thinks in systems, not tickets.', 'آمانج هسته پرداخت ما را بدون یک دقیقه قطعی بازسازی کرد؛ به سیستم فکر می‌کند، نه تیکت.', 'Sara Lindqvist', 'سارا لیندکویست', 'CTO, NexaPay', 'مدیر فنی، نکساپی'],
    ['He turned our flaky monolith into services that scale themselves. Incidents dropped 70%.', 'مونولیت ما را به سرویس‌های خودمقیاس‌پذیر تبدیل کرد. حوادث ۷۰٪ کم شد.', 'Daniel Osei', 'دنیل اوسی', 'Head of Engineering, PulseGrid', 'مدیر مهندسی، پالس‌گرید'],
    ['Calm under pressure, ruthless about code quality. Every review makes the team better.', 'آرام زیر فشار، سخت‌گیر در کیفیت کد. هر ریویو تیم را بهتر می‌کند.', 'Mina Karimi', 'مینا کریمی', 'Product Lead, Atlas', 'مدیر محصول، اطلس'],
  ].forEach((r) => insT.run(...r));

  const body = '## Why architecture comes first\n\nMost backends fail from **bad boundaries**, not bad code.\n\n- What must never be lost?\n- What can be late?\n- What can be recomputed?\n\n## Idempotency is a product feature\n\nDesign mutating endpoints so retries are no-ops.';
  const insB = db.prepare('INSERT INTO blog_posts (slug,title,titleFa,excerpt,excerptFa,content,contentFa,tags,publishedAt,readingMins) VALUES (?,?,?,?,?,?,?,?,?,?)');
  insB.run('architecture-first-node', 'Architecture-First Node.js', 'Node.js با معماری در اولویت', 'Boundaries, idempotency and consistency budgets.', 'مرزها، آی‌دمپوتنسی و بودجه سازگاری.', body, body, 'Architecture,Node.js', '2025-11-18', 7);
  insB.run('mongo-at-scale', 'MongoDB at Scale', 'مانگو‌دی‌بی در مقیاس بالا', 'Sharding lessons from 800k MAU.', 'درس‌های شاردینگ برای ۸۰۰ هزار کاربر.', body, body, 'MongoDB,Performance', '2025-09-02', 9);
  insB.run('events-not-monoliths', 'Events, Not Monoliths', 'رویدادها، نه مونولیت‌ها', 'Decoupling payments with event streams.', 'جداسازی پرداخت با استریم رویداد.', body, body, 'Kafka,Redis', '2025-06-21', 6);

  db.prepare('INSERT OR REPLACE INTO site_settings (key,value) VALUES (?,?)').run('name', 'Amanj Moezzi');
  console.log('✓ Seeded projects, skills, experience, testimonials, blog posts.');
} else {
  console.log('Database already seeded — skipping. Use `npm run db:reset` to reseed.');
}
db.close();
