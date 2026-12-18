<div align="center">

# Amanj Moezzi — Portfolio & Admin Studio

**A cinematic, scroll-driven portfolio for a backend engineer — paired with a full content studio.**

Bilingual English / فارسی · Dark & Light themes · SQLite-backed · Zero external CMS

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)

[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)

**[Live Demo](#-quick-start)** · **[Admin Panel](#-admin-studio)** · **[API Reference](#-api-reference)** · **[Deployment](#-deployment)**

</div>

---

## ✨ Overview

This repository is the complete source for **amanjmoezi.dev** — the personal portfolio of
**Amanj Moezzi (آمانج معزی)**, a backend engineer specializing in Node.js, Express, MongoDB and
scalable system architecture.

It is two products in one codebase:

1. **A public portfolio** — scroll-choreographed storytelling with canvas particles, pinned
   horizontal project gallery, self-drawing architecture diagrams, an animated timeline, bilingual
   RTL support and a real contact pipeline.
2. **An admin studio** (`/admin`) — a password-protected dashboard to manage every piece of content
   (inbox with read tracking, projects, skills, experience, testimonials, blog posts, site profile,
   one-click JSON backups) plus a **first-party traffic analytics suite** with source attribution,
   geo detection and live visit feed.

Everything is persisted in a local SQLite database via `better-sqlite3` — no external CMS, no
third-party services, no API keys required to run.

---

## 📸 Screenshots

<div align="center">

### Public Portfolio

<img src="docs/screenshots/home.jpg" alt="Portfolio homepage — hero section" width="100%" />

<br /><br />

### Admin Studio

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/login.jpg" alt="Admin login screen" width="100%" /><br /><sub><b>Sign in</b> — split-screen brand panel</sub></td>
    <td width="50%"><img src="docs/screenshots/dashboard.jpg" alt="Admin dashboard overview" width="100%" /><br /><sub><b>Overview</b> — stats, activity chart, recent messages</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/inbox.jpg" alt="Admin inbox" width="100%" /><br /><sub><b>Inbox</b> — search, unread filters, quick reply</sub></td>
    <td width="50%"><img src="docs/screenshots/projects.jpg" alt="Admin projects" width="100%" /><br /><sub><b>Projects</b> — bilingual CRUD with gradient previews</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/light.jpg" alt="Light theme dashboard" width="100%" /><br /><sub><b>Light theme</b> — full token-based theming</sub></td>
    <td width="50%"><img src="docs/screenshots/mobile.jpg" alt="Mobile admin" width="100%" /><br /><sub><b>Mobile</b> — responsive down to 360px</sub></td>
  </tr>
</table>

### Traffic Analytics

<div align="center">
<img src="docs/screenshots/traffic.jpg" alt="Traffic and sources dashboard" width="100%" />
<br /><sub><b>Traffic & sources</b> — live visitors, daily views chart, source attribution, countries, devices, campaigns and a live visit feed</sub>
</div>

</div>

---

## 🚀 Features

### Public Portfolio

| | Feature |
|---|---|
| 🎬 | **Scroll cinematic** — Lenis inertial scroll, gradient progress bar, per-word masked reveals, scroll-scrubbed sections |
| 🌌 | **WebGL hero** — interactive Three.js scene reacting to the pointer and scaling away on scroll, lazy-loaded and disabled for reduced motion |
| 🧩 | **Pinned project gallery** — horizontal scroll-jacked showcase on desktop, snap rail on mobile, gradient artwork per project |
| 📐 | **Self-drawing architecture diagram** — SVG paths animate as you scroll through the skills section |
| 🕰️ | **Animated career timeline** — line fills with scroll progress; bilingual role & company entries |
| 🌍 | **Full bilingual EN / فارسی** — complete dictionaries, Vazirmatn typeface, `dir="rtl"` flipping with logical CSS properties |
| 🌗 | **Dark & Light themes** — CSS-variable design tokens, persisted in `localStorage` |
| 💬 | **Testimonials slider & blog** — auto-advancing quote cards and a Markdown-powered blog |
| ✅ | **Working contact form** — Zod validation, in-memory rate limiting (5 / 10 min / IP), messages stored in SQLite |
| 📊 | **Built-in first-party analytics** — every visit is tracked automatically (source, country, device, dwell time, scroll depth) with zero third-party scripts |
| 🔎 | **SEO out of the box** — metadata, Open Graph image, JSON-LD `Person` schema, `sitemap.xml`, `robots.txt`, generated favicon |
| ♿ | **Accessible** — semantic landmarks, skip link, ARIA labels, visible focus rings, `prefers-reduced-motion` respected everywhere |

### Admin Studio (`/admin`)

| | Feature |
|---|---|
| 🔐 | **Secure login** — `ADMIN_PASSWORD` env, HTTP-only cookie storing a SHA-256 hash (never the password), 8-hour session, `timingSafeEqual` |
| 📊 | **Overview dashboard** — unread counts, content metrics, 14-day message activity chart, recent messages, featured projects |
| 📈 | **Traffic & sources** — live visitor count, views/unique visitors/avg time/bounce KPIs, daily area chart, source attribution (Google, Instagram, Telegram, ChatGPT…), countries & cities with flags, devices/browsers/OS, top pages, campaigns and a live visit feed (auto-refreshes every 15s) |
| 🔗 | **UTM campaign link builder** — generate tagged links for Instagram bio, stories, newsletters… and see per-campaign performance |
| 🧹 | **Traffic history control** — clear all recorded visits from Settings when you want a fresh start |
| 📥 | **Inbox** — search across name/email/subject/body, All/Unread filter, mark one or all as read, one-click `mailto:` reply, delete with confirmation |
| 📁 | **Projects** — create / edit / delete, feature toggle, EN + FA titles & descriptions, tags, year, link, gradient picker |
| 🛠️ | **Skills** — grouped by category, proficiency slider with progress bars |
| 💼 | **Experience** — full timeline CRUD with sort order and Persian translations |
| 💬 | **Testimonials** — bilingual quotes, author name and role |
| ✍️ | **Blog posts** — full CRUD with automatic slug generation, duplicate-slug protection, Markdown content in both languages |
| ⚙️ | **Settings** — site profile fields, **one-click JSON backup** of all content, traffic history reset, session & security overview |
| 🎨 | **Polished UI** — slide-over forms, confirmation dialogs, toast notifications, dark/light toggle, refresh button, mobile drawer |

---

## ⚡ Quick Start

**Requirements:** Node.js ≥ 18.17

```bash
# 1) Clone
git clone https://github.com/amanjmoezi/amanj-portfolio.git
cd amanj-portfolio

# 2) Install dependencies
npm install

# 3) Configure environment
cp .env.example .env.local
# then edit .env.local and set ADMIN_PASSWORD

# 4) Run
npm run dev
```

Open the site at **http://localhost:3000** and the admin studio at **http://localhost:3000/admin**.

> The database auto-creates and auto-seeds with sample content on first run, so no manual setup
> is required. Use `npm run db:seed` to seed explicitly, or `npm run db:reset` to wipe and reseed.

---

## 🔑 Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `ADMIN_PASSWORD` | ✅ | `admin123` | Password for `/admin` — **change this** before deploying |
| `NEXT_PUBLIC_SITE_URL` | recommended | `http://localhost:3000` | Canonical site URL for metadata, Open Graph, sitemap and JSON-LD |
| `DATABASE_PATH` | optional | `./data/portfolio.db` | SQLite database file location |
| `ANALYTICS_SALT` | optional | built-in salt | Salt used when hashing visitor IPs (set your own in production) |

---

## 🗂️ Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Run TypeScript with `--noEmit` |
| `npm run lint` | Run Next.js ESLint |
| `npm run db:seed` | Create tables and insert sample content (idempotent) |
| `npm run db:reset` | Delete the database file and reseed from scratch |

---

## 📁 Project Structure

```text
├── docs/screenshots/           # Images used in this README
├── scripts/seed.mjs            # Standalone database seed script
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Fonts, metadata, JSON-LD, root shell
│   │   ├── page.tsx            # Homepage (server component, reads SQLite)
│   │   ├── template.tsx        # Page transition wrapper
│   │   ├── globals.css         # Design tokens (CSS vars), glass, grain, animations
│   │   ├── blog/[slug]/        # Article page
│   │   ├── admin/
│   │   │   ├── page.tsx        # Auth gate + server data fetching
│   │   │   ├── admin-client.tsx # Login screen, shell, sidebar, toasts
│   │   │   ├── admin-ui.tsx    # Drawer, ConfirmDialog, Field, EmptyState
│   │   │   ├── admin-types.ts  # Shared types & helpers
│   │   │   └── sections/       # Overview, Traffic, Messages, Projects, Skills,
│   │   │                       # Experience, Testimonials, Posts, Settings
│   │   ├── api/
│   │   │   ├── projects/       # Public projects endpoint
│   │   │   ├── contact/        # Rate-limited contact form handler
│   │   │   ├── track/          # Page-view + engagement beacons
│   │   │   └── admin/          # Protected CRUD + analytics endpoints
│   │   ├── sitemap.ts · robots.ts · opengraph-image.tsx · icon.tsx
│   ├── components/             # Hero, Projects, Skills, Experience, Blog, …
│   │   └── analytics-tracker.tsx # Client beacon tracker (page views + engagement)
│   └── lib/
│       ├── db.ts               # Schema, CRUD queries, visits, seed content
│       ├── auth.ts             # Admin token & `requireAdmin` guard
│       ├── analytics.ts        # Aggregation engine for the Traffic dashboard
│       ├── analytics-sources.ts # Source classification (UTM, referrer, platforms)
│       ├── analytics-geo.ts    # UA parser, IP hashing, multi-layer geo detection
│       ├── i18n.tsx            # EN/FA dictionary + RTL handling
│       └── markdown.tsx        # Lightweight Markdown → React renderer
├── tailwind.config.ts          # Token-mapped Tailwind theme
└── next.config.mjs
```

---

## 🛡️ Admin Studio

1. Visit **`/admin`**.
2. Sign in with the `ADMIN_PASSWORD` from `.env.local`.
3. Manage content from the sidebar:

| Section | What you can do |
|---|---|
| **Overview** | At-a-glance stats, 14-day message chart, recent messages, featured projects |
| **Traffic** | Live visitors, KPIs, area chart, sources, countries, devices, pages, campaigns, UTM builder, live feed |
| **Inbox** | Search, filter, mark read/unread, mark all read, reply by email, delete |
| **Projects** | Full bilingual CRUD, feature toggle, gradient/year/link fields |
| **Skills** | Add, edit, remove skills with category and 0–100 proficiency |
| **Experience** | Manage roles, companies, periods (EN/FA), descriptions and sort order |
| **Testimonials** | Manage quotes, authors and roles in both languages |
| **Blog posts** | Manage articles with Markdown content, slug, date, reading time and tags |
| **Settings** | Site profile, JSON backup export, traffic history reset, security notes |

All admin APIs are guarded server-side by `requireAdmin()` and validate input with **Zod**.
Unauthenticated requests receive `401`.

---

## 📊 Analytics Engine

A complete, privacy-first analytics stack built directly into the app — **no Google Analytics, no cookies, no third-party scripts**.

### What gets tracked automatically

`<AnalyticsTracker />` is mounted in the root layout and sends a beacon on every page view:

| Signal | Details |
|---|---|
| **Page** | path, page title, referrer |
| **Attribution** | `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` |
| **Geo** | country, city, region, timezone |
| **Device** | desktop / mobile / tablet, browser, OS, screen size, language |
| **Engagement** | active dwell time (only while the tab is visible) and max scroll depth, flushed every 15s and on page leave |

Visitor IDs live in `localStorage`, sessions in `sessionStorage`. `/admin`, `/api/*` and users with **Do Not Track** are skipped.

### Source attribution — Google, Instagram, Telegram, ChatGPT & more

A built-in classifier (`src/lib/analytics-sources.ts`) resolves traffic in three passes:

1. **UTM parameters** override everything (`utm_source=instagram` → Instagram / social).
2. **Referrer hostname** is matched against 50+ known platforms grouped by category:
   - **Search** — Google, Bing, Yahoo, DuckDuckGo, Yandex, Baidu, Ecosia, Brave, Startpage, Qwant, Naver…
   - **Social** — Instagram, Facebook, X (Twitter), LinkedIn, TikTok, Pinterest, Reddit, Threads, Telegram, WhatsApp, Discord, Snapchat
   - **Video** — YouTube, Vimeo, Twitch
   - **AI assistants** — ChatGPT, Perplexity, Claude, Gemini, Copilot, You.com, Phind
   - **Email** — Gmail, Outlook, Substack, Mailchimp, Kit
   - **Developer / communities** — GitHub, DEV, Hashnode, Stack Overflow, Hacker News, Medium, Product Hunt, Notion
   - Everything else is kept as a **referral** with its domain, or **direct** when there is no referrer.
3. **Session inheritance** — later page views in the same session keep the entry source, campaign and geolocation.

> Apps like Instagram's in-app browser and WhatsApp often strip the referrer. The **Campaign link builder** in the Traffic dashboard generates tagged URLs (e.g. `?utm_source=instagram&utm_medium=bio&utm_campaign=portfolio-launch`) so those clicks are still attributed.

### Geo detection — four layers

1. **Edge / CDN headers** — `cf-ipcountry` (Cloudflare), `x-vercel-ip-country` + city (Vercel), `cloudfront-viewer-country`, `fastly-country`.
2. **Local cache** — results cached in `geo_cache` keyed by the hashed IP.
3. **IP lookup fallback** — `ipwho.is` (HTTPS, no API key) with a 1.8s timeout, only for public IPs.
4. **Timezone heuristic** — offline timezone → country map (covers ~130 zones), also used for localhost/private IPs in development.

### Dashboard & privacy

- Live visitors (last 5 minutes), views, unique visitors, sessions, average time on page, average scroll depth, bounce rate.
- Daily area chart (7 / 30 / 90 days), devices donut, browsers & OS, top countries with flags + top cities, top pages, campaigns and a live visit feed — auto-refreshes every 15 seconds.
- **Bots are filtered** using a comprehensive crawler/headless UA pattern list and counted separately.
- **Privacy by design:** raw IPs are never stored — only a salted SHA-256 hash (`ANALYTICS_SALT`), all data stays in your own SQLite file.
- **Fresh start:** *Settings → Traffic history → Clear traffic history* deletes every recorded visit.

---

## 🔌 API Reference

### Public

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/projects` | List projects ordered by year |
| `POST` | `/api/contact` | Submit contact message (Zod validated, rate-limited) |
| `POST` | `/api/track` | Record a page view via `sendBeacon` (source, geo, device, UTM) |
| `POST` | `/api/track/engage` | Update dwell time and scroll depth for the latest page view |

### Auth

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/login` | Sign in — sets HTTP-only session cookie |
| `DELETE` | `/api/admin/login` | Sign out — clears cookie |

### Admin (authenticated)

| Resource | Endpoints |
|---|---|
| Projects | `GET /api/admin/projects` · `POST` · `PUT` · `DELETE ?id=` |
| Skills | `GET /api/admin/skills` · `POST` · `PUT` · `DELETE ?id=` |
| Experience | `GET /api/admin/experience` · `POST` · `PUT` · `DELETE ?id=` |
| Testimonials | `GET /api/admin/testimonials` · `POST` · `PUT` · `DELETE ?id=` |
| Blog posts | `GET /api/admin/posts` · `POST` · `PUT` · `DELETE ?id=` |
| Messages | `GET /api/admin/messages` · `PATCH` `{ id, read }` · `DELETE ?id=` |
| Settings | `GET /api/admin/settings` · `PUT` |
| Analytics | `GET /api/admin/analytics?days=30` (aggregated traffic report) · `DELETE /api/admin/analytics` (clear history) |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 14** (App Router, Server Components) |
| Language | **TypeScript 5** |
| Styling | **Tailwind CSS 3.4** + CSS custom-property design tokens |
| Animation | **Three.js**, **Framer Motion**, **GSAP**, **Lenis** |
| Data | **SQLite** via `better-sqlite3` |
| Validation | **Zod** |
| Analytics | First-party tracker (sendBeacon) · UA parser · 50+ source classifier · CDN headers + IP lookup + timezone fallback |
| Icons | **Lucide React** |
| Fonts | Space Grotesk (display) · Inter (body) · Vazirmatn (Persian) via `next/font` |

### Data model

SQLite tables created automatically in `src/lib/db.ts`:

`projects` · `skills` · `experience` · `testimonials` · `blog_posts` · `contact_messages` · `site_settings` · `visits` · `geo_cache`

---

## 🎨 Customization

- **Colors & theme** — edit CSS variables at the top of `src/app/globals.css`
  (`--canvas`, `--surface`, `--accent`, `--violet`, `--cyan`, …) and map them in
  `tailwind.config.ts`. Light-theme overrides live under `html.light`.
- **Fonts** — swap the `next/font` setup in `src/app/layout.tsx`
  (`--font-display`, `--font-sans`, `--font-fa`).
- **Content** — edit seed data in `src/lib/db.ts` / `scripts/seed.mjs`, or manage everything live
  from `/admin`.
- **Translations** — UI strings live in `src/lib/i18n.tsx`.
- **Sections** — add, remove or reorder sections in `src/app/page.tsx`; each section is a
  self-contained component in `src/components/`.
- **Project artwork** — gradient names (`indigo`, `violet`, `cyan`, `rose`, `amber`, `emerald`) are
  mapped in `ProjectArt` (`src/components/ui.tsx`).

---

## 🚢 Deployment

```bash
npm install
npm run build
npm start
```

Works on any Node.js host (VPS, Railway, Render, Fly.io, …). Set at least:

```env
ADMIN_PASSWORD=your-strong-password
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

> **Serverless note:** SQLite needs a writable, persistent filesystem. On serverless platforms,
> mount a persistent volume and point `DATABASE_PATH` at it — or swap the data layer for a hosted
> database.

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

**Built with care by [Amanj Moezzi](https://github.com/amanjmoezi)**

</div>
