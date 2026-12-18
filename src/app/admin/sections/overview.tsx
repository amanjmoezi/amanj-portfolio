'use client';
import { useMemo } from 'react';
import {
  Mail, FolderKanban, FileText, Quote, Sparkles, ArrowUpRight, Clock, Plus, Inbox, Star, Wrench, Briefcase, MessageSquare,
} from 'lucide-react';
import type { AdminData, Section } from '../admin-types';
import { timeAgo, initials, avatarGradient, PROJECT_GRADIENTS, BTN_PRIMARY } from '../admin-types';

function StatCard({
  label, value, note, icon, tone, onClick,
}: { label: string; value: string | number; note: string; icon: React.ReactNode; tone: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group text-start glass rounded-3xl p-5 flex flex-col justify-between gap-4 min-h-[132px]">
      <div className="flex items-start justify-between gap-3 w-full">
        <span className={`grid place-items-center h-10 w-10 rounded-2xl bg-gradient-to-br ${tone} text-white shadow-lg`} aria-hidden>{icon}</span>
        <ArrowUpRight size={16} className="text-muted opacity-0 -translate-x-1 translate-y-1 transition group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0" aria-hidden />
      </div>
      <div>
        <p className="font-display font-bold text-3xl leading-none tabular-nums text-ink">{value}</p>
        <p className="text-[13px] font-medium text-ink/85 mt-1.5">{label}</p>
        <p className="text-[11px] text-muted mt-0.5">{note}</p>
      </div>
    </button>
  );
}

function ActivityChart({ data }: { data: AdminData }) {
  const days = useMemo(() => {
    const out: { key: string; label: string; count: number }[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({ key, label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), count: 0 });
    }
    const index = new Map(out.map((d, i) => [d.key, i]));
    for (const m of data.messages) {
      const d = new Date(m.createdAt.includes('T') ? m.createdAt : m.createdAt.replace(' ', 'T') + 'Z');
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const i = index.get(key);
      if (i !== undefined) out[i].count++;
    }
    return out;
  }, [data.messages]);
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((s, d) => s + d.count, 0);

  return (
    <div className="glass rounded-3xl p-5 md:p-6">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2">
            <MessageSquare size={16} className="text-accent" aria-hidden /> Message activity
          </h2>
          <p className="text-xs text-muted mt-0.5">Last 14 days</p>
        </div>
        <span className="rounded-full bg-accent/10 text-accent px-3 py-1 text-xs font-semibold tabular-nums">{total} received</span>
      </div>
      <div className="flex items-end gap-1.5 sm:gap-2 h-36">
        {days.map((d) => (
          <div key={d.key} className="group relative flex-1 flex flex-col items-center justify-end h-full gap-1.5">
            <span className="absolute -top-1 text-[10px] font-mono text-muted opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">{d.count}</span>
            <div
              className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${d.count ? 'bg-gradient-to-t from-accent-soft to-cyan2' : 'bg-line/10'}`}
              style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }}
              title={`${d.label}: ${d.count} message${d.count === 1 ? '' : 's'}`}
            />
            <span className="text-[9px] font-mono text-muted/70 hidden sm:block">{d.label.split(' ')[0]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Overview({ data, onNavigate }: { data: AdminData; onNavigate: (s: Section) => void }) {
  const unread = data.messages.filter((m) => !m.read).length;
  const featured = data.projects.filter((p) => p.featured).length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-line/10 bg-gradient-to-br from-accent/15 via-surface to-cyan2/10 p-6 md:p-8">
        <div aria-hidden className="absolute -top-24 -end-16 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 start-1/3 h-56 w-56 rounded-full bg-cyan2/15 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-2 flex items-center gap-2">
              <Sparkles size={13} aria-hidden /> {today}
            </p>
            <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-ink">{greeting}, {data.settings.name || 'Amanj'}.</h1>
            <p className="text-sm text-muted mt-2 max-w-lg leading-relaxed">
              {unread > 0
                ? `You have ${unread} unread message${unread === 1 ? '' : 's'} waiting for a reply.`
                : 'Your inbox is clear. Everything on the site is up to date.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={() => onNavigate('projects')} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> New project</button>
            <button onClick={() => onNavigate('posts')} className="inline-flex items-center gap-2 rounded-full border border-line/15 bg-surface/60 px-4 py-2.5 text-sm font-medium text-ink hover:border-accent/40">
              <FileText size={15} aria-hidden /> New post
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Key metrics" className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Unread messages" value={unread} note={`${data.messages.length} total conversations`} icon={<Mail size={18} />} tone="from-indigo-500 to-violet-600" onClick={() => onNavigate('messages')} />
        <StatCard label="Projects" value={data.projects.length} note={`${featured} featured on homepage`} icon={<FolderKanban size={18} />} tone="from-cyan-500 to-blue-600" onClick={() => onNavigate('projects')} />
        <StatCard label="Blog posts" value={data.posts.length} note="Published articles" icon={<FileText size={18} />} tone="from-fuchsia-500 to-purple-600" onClick={() => onNavigate('posts')} />
        <StatCard label="Testimonials" value={data.testimonials.length} note={`${data.skills.length} skills · ${data.experience.length} roles`} icon={<Quote size={18} />} tone="from-amber-500 to-rose-500" onClick={() => onNavigate('testimonials')} />
      </section>

      {/* Chart + Inbox */}
      <section className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3"><ActivityChart data={data} /></div>

        <div className="lg:col-span-2 glass rounded-3xl p-5 md:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2"><Inbox size={16} className="text-accent" aria-hidden /> Recent messages</h2>
            <button onClick={() => onNavigate('messages')} className="text-xs font-medium text-accent hover:underline">View all</button>
          </div>
          {data.messages.length === 0 ? (
            <p className="text-sm text-muted flex-1 grid place-items-center text-center py-6">No messages yet.<br />Submissions will appear here.</p>
          ) : (
            <ul className="space-y-1 -mx-2">
              {data.messages.slice(0, 4).map((m) => (
                <li key={m.id}>
                  <button onClick={() => onNavigate('messages')} className="w-full flex items-center gap-3 rounded-2xl px-2 py-2.5 text-start hover:bg-line/[0.06] transition-colors">
                    <span className={`relative grid place-items-center h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br ${avatarGradient(m.name)} text-white text-xs font-bold`} aria-hidden>
                      {initials(m.name)}
                      {!m.read && <span className="absolute -top-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-cyan2 ring-2 ring-surface" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm ${m.read ? 'text-muted' : 'text-ink font-semibold'}`}>{m.name}</span>
                        <span className="shrink-0 text-[10px] font-mono text-muted">{timeAgo(m.createdAt)}</span>
                      </span>
                      <span className="block truncate text-xs text-muted mt-0.5">{m.subject || m.message}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Content summary */}
      <section className="glass rounded-3xl p-5 md:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2"><LayersIcon /> Content at a glance</h2>
          <span className="text-xs text-muted flex items-center gap-1.5"><Clock size={12} aria-hidden /> Live from database</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Projects', count: data.projects.length, icon: <FolderKanban size={16} />, to: 'projects' as Section, hint: 'Portfolio case studies' },
            { label: 'Skills', count: data.skills.length, icon: <Wrench size={16} />, to: 'skills' as Section, hint: 'Stack & proficiency' },
            { label: 'Experience', count: data.experience.length, icon: <Briefcase size={16} />, to: 'experience' as Section, hint: 'Career timeline' },
            { label: 'Testimonials', count: data.testimonials.length, icon: <Star size={16} />, to: 'testimonials' as Section, hint: 'Client quotes' },
          ].map((item) => (
            <button key={item.label} onClick={() => onNavigate(item.to)} className="flex items-center gap-3 rounded-2xl border border-line/10 bg-surface/40 p-3.5 text-start transition-colors hover:border-accent/40 hover:bg-surface/70">
              <span className="grid place-items-center h-9 w-9 rounded-xl bg-accent/10 text-accent shrink-0" aria-hidden>{item.icon}</span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2"><span className="font-display font-bold text-lg tabular-nums text-ink">{item.count}</span><span className="text-sm text-ink/85">{item.label}</span></span>
                <span className="block text-[11px] text-muted truncate">{item.hint}</span>
              </span>
            </button>
          ))}
        </div>
        {featured > 0 && (
          <div className="mt-4 pt-4 border-t border-line/10 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted me-1">Featured</span>
            {data.projects.filter((p) => p.featured).map((p) => (
              <button key={p.id} onClick={() => onNavigate('projects')} className="inline-flex items-center gap-2 rounded-full border border-line/12 bg-surface/50 ps-1.5 pe-3 py-1 text-xs text-ink/90 hover:border-accent/40">
                <span className={`h-5 w-5 rounded-full bg-gradient-to-br ${PROJECT_GRADIENTS[p.gradient] ?? PROJECT_GRADIENTS.indigo}`} aria-hidden />
                {p.title}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LayersIcon() {
  return <span className="grid place-items-center h-5 w-5 rounded-md bg-accent/12 text-accent" aria-hidden><span className="block h-2 w-2 rounded-sm bg-accent" /></span>;
}
