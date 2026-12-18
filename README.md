<div align="center">

# Amanj Moezzi — Portfolio & Admin Studio

**A cinematic, bilingual portfolio for a backend engineer — with a full content studio and a built-in first-party traffic analytics engine.**

Next.js 14 · TypeScript · Tailwind CSS · SQLite · Zero external CMS · Zero third-party trackers

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://github.com/WiseLibs/better-sqlite3)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

[Overview](#-overview) · [Preview](#-preview) · [Analytics Engine](#-traffic-analytics-engine) · [Quick Start](#-quick-start) · [API](#-api-reference) · [Deployment](#-deployment)

</div>

---

## ✨ Overview

This is the complete source code of **amanjmoezi.dev** — the personal portfolio of
**Amanj Moezzi (آمانج معزی)**, a backend engineer focused on Node.js, Express, MongoDB and
scalable system architecture.

It is three products in one codebase, backed by a single SQLite file:

| | Product | What it does |
|---|---|---|
| 🎬 | **Public portfolio** | Scroll-driven storytelling: WebGL hero, pinned horizontal project gallery, self-drawing architecture diagram, animated timeline, bilingual EN/فارسی with RTL, Markdown blog and a real contact pipeline. |
| 🛠️ | **Admin studio** `/admin` | Password-protected dashboard to manage everything: inbox, projects, skills, experience, testimonials, blog posts, site profile and JSON backups. |
| 📊 | **Traffic analytics engine** | First-party, privacy-friendly analytics built directly into the app: detects **where visitors come from** (Google, Instagram, Telegram, ChatGPT…), **which country** they are in, their device, dwell time and scroll depth — no cookies, no external scripts. |

> **No setup beyond `npm install`.** The database auto-creates and auto-seeds with realistic
> sample content on first launch. All data — content, messages and visits — lives in a single
> local SQLite file (`data/portfolio.db`).

---

## 🖼️ Preview

<div align="center">

<img src="docs/screenshots/home.jpg" alt="Portfolio homepage — WebGL hero" width="100%" />
<br /><sub><b>Public portfolio</b> — dark-first design, WebGL hero and scroll-driven storytelling</sub>

<br /><br />

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/login.jpg" alt="Admin login" width="100%" /><br /><sub><b>Sign in</b> — split-screen brand panel, show/hide password</sub></td>
    <td width="50%"><img src="docs/screenshots/dashboard.jpg" alt="Admin overview" width="100%" /><br /><sub><b>Overview</b> — KPIs, 14-day message chart, recent inbox</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/inbox.jpg" alt="Admin inbox" width="100%" /><br /><sub><b>Inbox</b> — search, unread filter, quick reply, mark all read</sub></td>
    <td width="50%"><img src="docs/screenshots/projects.jpg" alt="Admin projects" width="100%" /><br /><sub><b>Projects</b> — bilingual CRUD with gradient previews</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/light.jpg" alt="Light theme" width="100%" /><br /><sub><b>Light theme</b> — full token-based theming</sub></td>
    <td width="50%"><img src="docs/screenshots/mobile.jpg" alt="Mobile admin" width="100%" /><br /><sub><b>Mobile</b> — responsive down to 360px</sub></td>
  </tr>
</table>

### Traffic Analytics

<img src="docs/screenshots/traffic.jpg" alt="Traffic and sources dashboard" width="100%" />
<br /><sub><b>Traffic & sources</b> — live visitors, daily views chart, source attribution, countries, devices, campaigns and a live visit feed</sub>

</div>

---

## 🚀 Feature Highlights

### Public Portfolio

| | Feature |
|---|---|
| 🎬 | **Cinematic scroll** — Lenis inertial scrolling, gradient progress bar, masked per-word reveals, scroll-scrubbed sections |
| 🌌 | **WebGL hero** — interactive Three.js scene that reacts to the pointer and scales away on scroll, lazy-loaded and disabled under reduced motion |
| 🧩 | **Pinned project gallery** — GSAP horizontal scroll-jacking on desktop, snap rail on mobile, gradient artwork per project |
| 📐 | **Self-drawing architecture diagram** — SVG paths and nodes animate as you scroll through the skills section |
| 🕰️ | **Animated career timeline** — scroll-linked progress line, bilingual roles and companies |
| 🌍 | **Full bilingual EN / فارسی** — complete dictionaries, Vazirmatn typeface, `dir="rtl"` flipping with logical CSS properties |
| 🌗 | **Dark & Light themes** — CSS-variable design tokens persisted in `localStorage` |
| 💬 | **Testimonials & blog** — auto-advancing quote slider and a Markdown-powered blog |
| ✅ | **Real contact pipeline** — Zod validation, rate limiting (5 / 10 min / IP), messages stored in SQLite and surfaced in the admin inbox |
| 📊 | **Automatic visit tracking** — every page view is measured with source, country, device, dwell time and scroll depth |
| 🔎 | **SEO ready** — metadata, Open Graph image, JSON-LD `Person` schema, `sitemap.xml`, `robots.txt` and generated favicon |
| ♿ | **Accessible** — semantic landmarks, skip link, ARIA labels, focus rings, `prefers-reduced-motion` respected everywhere |

### Admin Studio

| | Feature |
|---|---|
| 🔐 | **Secure login** — `ADMIN_PASSWORD` env, HTTP-only cookie storing a SHA-256 hash (never the password), 8-hour session, `timingSafeEqual` comparison |
| 📊 | **Overview** — unread messages, content counts, 14-day message activity chart, recent messages, featured projects |
| 📈 | **Traffic dashboard** — live visitors, page views, unique visitors, avg. time on page, scroll depth, bounce rate, 7/30/90-day chart, sources, countries, devices, pages, campaigns and live feed (auto-refresh every 15s) |
| 📥 | **Inbox** — full-text search, All/Unread tabs, mark one or all as read, one-click `mailto:` reply, delete with confirmation |
| 📁 | **Projects** — full CRUD, feature toggle, EN + FA titles & descriptions, tags, year, link and gradient picker |
| 🛠️ | **Skills** — grouped by category with a 0–100 proficiency slider and progress bars |
| 💼 | **Experience** — timeline CRUD with sort order and Persian translations |
| 💬 | **Testimonials** — bilingual quotes, authors and roles |
| ✍️ | **Blog posts** — full CRUD with automatic slug generation, duplicate-slug protection and Markdown content in both languages |
| ⚙️ | **Settings** — site profile, one-click JSON backup of all content, traffic history reset, session & security overview |
| 🎨 | **Polished UI** — slide-over forms, confirmation dialogs, toast notifications, dark/light toggle, mobile drawer |

---

## 📊 Traffic Analytics Engine

A complete analytics stack written from scratch into the app — **no Google Analytics, no cookies, no third-party scripts, no external accounts**.

```mermaid
flowchart LR
  A([Visitor]) --> B["AnalyticsTracker<br/>sendBeacon"]
  B --> C[/"POST /api/track"/]
  C --> D{{Source attribution}}
  C --> E{{Geo detection}}
  C --> F{{Device & bot filter}}
  D --> D1["UTM params"]
  D --> D2["Referrer map<br/>45+ platforms"]
  D --> D3["Direct"]
  E --> E1["CDN headers"]
  E --> E2["IP lookup + cache"]
  E --> E3["Timezone fallback"]
  C --> G[("SQLite visits")]
  G --> H[/"GET /api/admin/analytics"/]
  H --> I["Traffic dashboard<br/>auto-refresh 15s"]
```

### What is captured automatically

`<AnalyticsTracker />` is mounted once in the root layout and records:

| Signal | Details |
|---|---|
| **Page** | path, page title, referrer |
| **Attribution** | `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` |
| **Geo** | country, city, region, timezone |
| **Device** | desktop / mobile / tablet, browser, OS, screen size, language |
| **Engagement** | active dwell time (only while the tab is visible) and max scroll depth — flushed every 15s and on page leave |
| **Identity** | visitor ID in `localStorage`, session ID in `sessionStorage` (no tracking cookies) |

`/admin`, `/api/*` and visitors with **Do Not Track** enabled are never tracked. A duplicate guard
prevents double counting from StrictMode or rapid reloads.

### Source attribution — who sent the visitor

A three-pass classifier (`src/lib/analytics-sources.ts`) resolves the source of every visit:

1. **UTM parameters** win over everything: `utm_source=instagram` → **Instagram · social**.
2. **Referrer hostname** is matched against 45+ known platforms, grouped into categories:

| Category | Detected sources |
|---|---|
| 🔍 **Search** | Google, Bing, Yahoo, DuckDuckGo, Yandex, Baidu, Ecosia, Brave Search, Startpage, Qwant, Naver, Seznam |
| 💬 **Social** | Instagram, Facebook, X (Twitter), LinkedIn, TikTok, Pinterest, Reddit, Threads, Telegram, WhatsApp, Discord, Snapchat |
| 🎥 **Video** | YouTube, Vimeo, Twitch |
| 🤖 **AI assistants** | ChatGPT, Perplexity, Claude, Gemini, Copilot, You.com, Phind |
| 📧 **Email** | Gmail, Outlook, Substack, Mailchimp, Kit |
| 👩‍💻 **Developer** | GitHub, DEV Community, Hashnode, Stack Overflow |
| 🔗 **Communities** | Hacker News, Medium, Product Hunt, Notion |
| 🧭 **Referral** | Any other external domain is shown with its hostname |
| 📍 **Direct** | No referrer and no UTM — comes with the campaign builder for tags |

3. **Session inheritance** — every later page view in the same session keeps the entry source, campaign and geolocation.

**Campaign link builder:** Instagram's in-app browser, WhatsApp and many apps strip the referrer.
The Traffic dashboard includes a UTM builder that generates links like:

```text
https://your-domain.com/?utm_source=instagram&utm_medium=bio&utm_campaign=portfolio-launch
```

Copy it with one click and watch per-campaign performance appear in the dashboard.

### Geo detection — four layers

| Layer | Source | Notes |
|---|---|---|
| 1 | **CDN / edge headers** | `cf-ipcountry` (Cloudflare), `x-vercel-ip-country` + city (Vercel), `cloudfront-viewer-country`, `fastly-country`, custom `x-country-code` |
| 2 | **Local cache** | Results cached in `geo_cache`, keyed by the hashed IP — no repeated lookups |
| 3 | **IP geolocation** | `ipwho.is` (HTTPS, no API key) with a 1.8s timeout, public IPs only |
| 4 | **Timezone heuristic** | Offline map of ~120 IANA timezones → country, also used for localhost / private IPs in development |

Country names come from `Intl.DisplayNames`, flags are generated from ISO codes, and the dashboard
also aggregates top cities.

### Dashboard & insights

- **KPI row:** page views, unique visitors, live visitors (last 5 minutes), average time on page, bounce rate, average scroll depth.
- **Area chart:** daily page views + unique visitors across **7 / 30 / 90 days**.
- **Sources & countries:** share bars with category badges, flags and city chips.
- **Devices:** donut chart for desktop/mobile/tablet, top browsers and operating systems.
- **Top pages, campaigns, live visit feed** with country, source, path, device, browser/OS, dwell time, scroll depth and relative time.
- **Real-time:** polls the secured analytics API every 15 seconds while the tab is visible.

### Quality & privacy by design

- **Bot filtering** — a broad crawler / headless / CLI user-agent pattern list flags non-human traffic (`is_bot`) and excludes it from human analytics while still counting it separately.
- **No raw IPs** — only a salted SHA-256 hash is stored (`ANALYTICS_SALT`), and geolocation results are cached under that hash.
- **No cookies, no third parties, no data leaves your server** (except an optional IP lookup on first sight of a public IP).
- **Fresh start** — *Settings → Traffic history → Clear traffic history* wipes every recorded visit.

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
# edit .env.local and set a strong ADMIN_PASSWORD

# 4) Start developing
npm run dev
```

- Portfolio → **http://localhost:3000**
- Admin studio → **http://localhost:3000/admin**

The database is created and seeded automatically on first run. To manage it explicitly:

```bash
npm run db:seed     # create tables + sample content (idempotent)
npm run db:reset    # delete the database file and reseed
```

---

## 🔑 Environment Variables

Copy `.env.example` → `.env.local`:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `ADMIN_PASSWORD` | ✅ | `admin123` | Password for `/admin` — **change this before deploying** |
| `NEXT_PUBLIC_SITE_URL` | recommended | `http://localhost:3000` | Canonical URL for metadata, Open Graph, sitemap and JSON-LD |
| `DATABASE_PATH` | optional | `./data/portfolio.db` | SQLite database file location |
| `ANALYTICS_SALT` | optional | built-in salt | Salt used to hash visitor IPs — set your own in production |

---

## 🗂️ Available Scripts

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

## 🧭 Project Structure

```text
├── docs/screenshots/              # Images used in this README
├── scripts/
│   └── seed.mjs                   # Standalone database schema + seed script
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Fonts, metadata, JSON-LD, tracker + providers
│   │   ├── page.tsx               # Homepage (server component, reads SQLite)
│   │   ├── template.tsx           # Page transitions
│   │   ├── globals.css            # Design tokens, glass, grain, admin animations
│   │   ├── blog/[slug]/           # Article page (Markdown, bilingual)
│   │   ├── admin/
│   │   │   ├── page.tsx           # Auth gate + server-side data fetching
│   │   │   ├── admin-client.tsx   # Login screen, shell, sidebar, toasts
│   │   │   ├── admin-ui.tsx       # Drawer, ConfirmDialog, Field, EmptyState
│   │   │   ├── admin-types.ts     # Shared types, API helper, formatters
│   │   │   └── sections/
│   │   │       ├── overview.tsx   # KPIs, message chart, recent activity
│   │   │       ├── traffic.tsx    # Analytics page (fetch, polling, ranges)
│   │   │       ├── traffic-charts.tsx  # Area chart, devices donut
│   │   │       ├── traffic-cards.tsx   # Sources, countries, top pages
│   │   │       ├── traffic-live.tsx    # Campaign builder + live visit feed
│   │   │       ├── messages.tsx   # Inbox
│   │   │       ├── projects.tsx · skills.tsx · experience.tsx
│   │   │       ├── testimonials.tsx · posts.tsx · settings.tsx
│   │   ├── api/
│   │   │   ├── projects/route.ts       # GET public projects
│   │   │   ├── contact/route.ts        # POST contact form (rate-limited)
│   │   │   ├── track/route.ts          # POST page-view beacon
│   │   │   ├── track/engage/route.ts   # POST dwell time + scroll depth
│   │   │   └── admin/
│   │   │       ├── login/ · messages/ · projects/ · skills/
│   │   │       ├── experience/ · testimonials/ · posts/ · settings/
│   │   │       └── analytics/          # GET traffic report · DELETE history
│   │   ├── sitemap.ts · robots.ts · opengraph-image.tsx · icon.tsx
│   ├── components/
│   │   ├── analytics-tracker.tsx  # Client beacon tracker (views + engagement)
│   │   ├── webgl-hero.tsx         # Three.js hero scene (lazy loaded)
│   │   ├── providers.tsx          # Theme, Lenis, cursor, progress bar
│   │   ├── nav.tsx · hero.tsx · about.tsx · manifesto.tsx
│   │   ├── projects.tsx · skills.tsx · experience.tsx
│   │   ├── testimonials.tsx · blog.tsx · footer.tsx · ui.tsx
│   └── lib/
│       ├── db.ts                  # Schema, CRUD, visits, geo cache, seed data
│       ├── auth.ts                # Admin token + requireAdmin guard
│       ├── analytics.ts           # Aggregation engine for the Traffic dashboard
│       ├── analytics-sources.ts   # UTM + referrer source classifier
│       ├── analytics-geo.ts       # UA parser, IP hashing, geo resolution
│       ├── i18n.tsx               # EN/FA dictionary + RTL handling
│       └── markdown.tsx           # Lightweight Markdown → React renderer
├── tailwind.config.ts             # Design tokens mapped to Tailwind
└── next.config.mjs
```

---

## 🛡️ Admin Studio

1. Open **`/admin`** and sign in with `ADMIN_PASSWORD`.
2. Use the sidebar to manage content and traffic:

| Section | What you can do |
|---|---|
| **Overview** | At-a-glance stats, 14-day message chart, recent messages, featured projects |
| **Traffic** | Live visitors, KPIs, daily area chart, traffic sources, countries & cities, devices/browsers/OS, top pages, UTM campaign builder, campaign performance, live visit feed |
| **Inbox** | Search messages, filter All/Unread, mark read/unread, mark all read, reply by email, delete |
| **Projects** | Bilingual CRUD, feature toggle, tags, year, link, gradient |
| **Skills** | Add/edit/remove skills with category and 0–100 proficiency |
| **Experience** | Roles, companies, periods (EN/FA), descriptions, sort order |
| **Testimonials** | Quotes, authors and roles in both languages |
| **Blog posts** | Markdown content, slug (auto-generated), date, reading time, tags |
| **Settings** | Site profile fields, JSON backup export, clear traffic history, security notes |

Every admin API is guarded by `requireAdmin()` (server-side, `timingSafeEqual` token check) and
validated with **Zod**; unauthenticated requests receive `401`.

---

## 🔌 API Reference

### Public & tracking

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/projects` | List projects ordered by year |
| `POST` | `/api/contact` | Submit contact message (Zod validated, rate-limited 5 / 10 min / IP) |
| `POST` | `/api/track` | Record a page view via `sendBeacon` — path, title, referrer, UTM, locale, screen, timezone |
| `POST` | `/api/track/engage` | Update dwell time and max scroll depth for the session's latest page view |

Tracking endpoints always respond `204` and never break the site. Requests are rate-limited and
requests with invalid payloads are silently ignored.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/login` | Sign in — sets an HTTP-only session cookie (8h) |
| `DELETE` | `/api/admin/login` | Sign out — clears the cookie |

### Admin (authenticated)

| Resource | Endpoints |
|---|---|
| Analytics | `GET /api/admin/analytics?days=30` — aggregated report (totals, series, sources, countries, cities, devices, browsers, OS, pages, campaigns, recent visits) · `DELETE /api/admin/analytics` — clear all traffic history |
| Messages | `GET` · `PATCH { id, read }` · `DELETE ?id=` |
| Projects | `GET` · `POST` · `PUT` · `DELETE ?id=` |
| Skills | `GET` · `POST` · `PUT` · `DELETE ?id=` |
| Experience | `GET` · `POST` · `PUT` · `DELETE ?id=` |
| Testimonials | `GET` · `POST` · `PUT` · `DELETE ?id=` |
| Blog posts | `GET` · `POST` · `PUT` · `DELETE ?id=` |
| Settings | `GET` · `PUT` |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 14** (App Router, Server Components) |
| Language | **TypeScript 5** |
| Styling | **Tailwind CSS 3.4** + CSS custom-property design tokens |
| Animation | **Three.js**, **Framer Motion**, **GSAP**, **Lenis** |
| Data | **SQLite** via `better-sqlite3` (WAL mode) |
| Validation | **Zod** |
| Analytics | First-party tracker (`sendBeacon`) · UA parser · 45+ source classifier · multi-layer geo resolution |
| Icons | **Lucide React** |
| Fonts | Space Grotesk (display) · Inter (body) · Vazirmatn (Persian) via `next/font` |

### Data model

Tables created automatically in `src/lib/db.ts` (schema mirrored in `scripts/seed.mjs`):

`projects` · `skills` · `experience` · `testimonials` · `blog_posts` · `contact_messages` · `site_settings` · `visits` · `geo_cache`

---

## 🎨 Customization

- **Colors & theme** — edit the CSS variables at the top of `src/app/globals.css`
  (`--canvas`, `--surface`, `--accent`, `--violet`, `--cyan`, …) and the mapping in
  `tailwind.config.ts`. Light-theme overrides live under `html.light`.
- **Fonts** — swap the `next/font` setup in `src/app/layout.tsx`
  (`--font-display`, `--font-sans`, `--font-fa`).
- **Content** — edit `SEED_*` data in `src/lib/db.ts` / `scripts/seed.mjs`, or manage everything
  live from `/admin`.
- **Translations** — UI strings live in `src/lib/i18n.tsx`.
- **Sections** — add, remove or reorder sections in `src/app/page.tsx`; each one is a
  self-contained component in `src/components/`.
- **Project artwork** — gradient names (`indigo`, `violet`, `cyan`, `rose`, `amber`, `emerald`)
  are mapped in `ProjectArt` (`src/components/ui.tsx`).
- **Analytics sources** — extend `RULES` in `src/lib/analytics-sources.ts` to teach the classifier
  new platforms or UTM tokens.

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
ANALYTICS_SALT=your-random-salt
```

- **Geo detection on hosting:** behind **Cloudflare**, **Vercel**, **CloudFront** or **Fastly**,
  country/city headers are read automatically — no IP lookup needed. Elsewhere the built-in
  `ipwho.is` fallback and timezone heuristic take over.
- **Serverless note:** SQLite needs a writable, persistent filesystem. Mount a persistent volume
  and point `DATABASE_PATH` at it (or swap the data layer for a hosted database).

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

**Built with care by [Amanj Moezzi](https://github.com/amanjmoezi)**

</div>
