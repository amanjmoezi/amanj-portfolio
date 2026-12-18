import type { Project, Skill, ExperienceItem, Testimonial, BlogPost, ContactMessage } from '@/lib/db';

export type Section = 'overview' | 'traffic' | 'messages' | 'projects' | 'skills' | 'experience' | 'testimonials' | 'posts' | 'settings';

export interface AdminData {
  projects: Project[];
  messages: ContactMessage[];
  skills: Skill[];
  experience: ExperienceItem[];
  testimonials: Testimonial[];
  posts: BlogPost[];
  settings: Record<string, string>;
}

export interface SectionProps {
  data: AdminData;
  refresh: () => void;
  notify: (msg: string, type?: 'ok' | 'err') => void;
}

export async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((payload as { error?: string }).error || 'Request failed');
  return payload as T;
}

export function parseDate(s: string): Date | null {
  if (!s) return null;
  const d = new Date(s.includes('T') ? s : s.replace(' ', 'T') + 'Z');
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDateTime(s: string): string {
  const d = parseDate(s);
  if (!d) return s;
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(s: string): string {
  const d = parseDate(s);
  if (!d) return '';
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-cyan-500 to-blue-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-fuchsia-500 to-purple-600',
];

export function avatarGradient(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
}

export const PROJECT_GRADIENTS: Record<string, string> = {
  indigo: 'from-indigo-600 via-violet-600 to-fuchsia-500',
  violet: 'from-violet-600 via-purple-600 to-indigo-500',
  cyan: 'from-cyan-500 via-sky-600 to-indigo-600',
  rose: 'from-rose-500 via-pink-600 to-violet-600',
  amber: 'from-amber-500 via-orange-600 to-rose-500',
  emerald: 'from-emerald-500 via-teal-600 to-cyan-600',
};

export const IN =
  'w-full rounded-xl bg-surface/80 border border-line/12 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-accent/60 focus:bg-surface';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-accent-soft to-violet2 shadow-[0_10px_30px_-10px_rgb(var(--accent)/0.7)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

export const BTN_GHOST =
  'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium border border-line/12 bg-surface/60 text-ink transition-colors hover:border-accent/40 hover:bg-surface active:scale-[0.98]';

export const BTN_ICON =
  'grid place-items-center h-9 w-9 rounded-xl border border-line/10 bg-surface/60 text-muted transition-colors hover:text-ink hover:border-accent/40 hover:bg-surface';
