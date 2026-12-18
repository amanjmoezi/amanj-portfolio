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
2. **An admin studio** (`/admin`) — a password-protected dashboard to manage every piece of content:
   inbox with read tracking, projects, skills, experience, testimonials, blog posts, site profile
   and one-click JSON backups.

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
| 🔎 | **SEO out of the box** — metadata, Open Graph image, JSON-LD `Person` schema, `sitemap.xml`, `robots.txt`, generated favicon |
| ♿ | **Accessible** — semantic landmarks, skip link, ARIA labels, visible focus rings, `prefers-reduced-motion` respected everywhere |

### Admin Studio (`/admin`)

| | Feature |
|---|---|
| 🔐 | **Secure login** — `ADMIN_PASSWORD` env, HTTP-only cookie storing a SHA-256 hash (never the password), 8-hour session, `timingSafeEqual` |
| 📊 | **Overview dashboard** — unread counts, content metrics, 14-day message activity chart, recent messages, featured projects |
| 📥 | **Inbox** — search across name/email/subject/body, All/Unread filter, mark one or all as read, one-click `mailto:` reply, delete with confirmation |
| 📁 | **Projects** — create / edit / delete, feature toggle, EN + FA titles & descriptions, tags, year, link, gradient picker |
| 🛠️ | **Skills** — grouped by category, proficiency slider with progress bars |
| 💼 | **Experience** — full timeline CRUD with sort order and Persian translations |
| 💬 | **Testimonials** — bilingual quotes, author name and role |
| ✍️ | **Blog posts** — full CRUD with automatic slug generation, duplicate-slug protection, Markdown content in both languages |
| ⚙️ | **Settings** — site profile fields, **one-click JSON backup** of all content, session & security overview |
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
│   │   │   └── sections/       # Overview, Messages, Projects, Skills,
│   │   │                       # Experience, Testimonials, Posts, Settings
│   │   ├── api/
│   │   │   ├── projects/       # Public projects endpoint
│   │   │   ├── contact/        # Rate-limited contact form handler
│   │   │   └── admin/          # Protected admin CRUD endpoints
│   │   ├── sitemap.ts · robots.ts · opengraph-image.tsx · icon.tsx
│   ├── components/             # Hero, Projects, Skills, Experience, Blog, …
│   └── lib/
│       ├── db.ts               # Schema, CRUD queries, seed content
│       ├── auth.ts             # Admin token & `requireAdmin` guard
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
| **Inbox** | Search, filter, mark read/unread, mark all read, reply by email, delete |
| **Projects** | Full bilingual CRUD, feature toggle, gradient/year/link fields |
| **Skills** | Add, edit, remove skills with category and 0–100 proficiency |
| **Experience** | Manage roles, companies, periods (EN/FA), descriptions and sort order |
| **Testimonials** | Manage quotes, authors and roles in both languages |
| **Blog posts** | Manage articles with Markdown content, slug, date, reading time and tags |
| **Settings** | Site profile, JSON backup export, security notes |

All admin APIs are guarded server-side by `requireAdmin()` and validate input with **Zod**.
Unauthenticated requests receive `401`.

---

## 🔌 API Reference

### Public

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/projects` | List projects ordered by year |
| `POST` | `/api/contact` | Submit contact message (Zod validated, rate-limited) |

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
| Icons | **Lucide React** |
| Fonts | Space Grotesk (display) · Inter (body) · Vazirmatn (Persian) via `next/font` |

### Data model

SQLite tables created automatically in `src/lib/db.ts`:

`projects` · `skills` · `experience` · `testimonials` · `blog_posts` · `contact_messages` · `site_settings`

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
