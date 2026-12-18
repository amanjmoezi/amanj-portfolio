'use client';
import { useEffect, useRef, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Mail, FolderKanban, Wrench, Briefcase, Quote, FileText, Settings, LogOut,
  ExternalLink, Sun, Moon, Menu, X, Lock, Eye, EyeOff, Check, RefreshCw, AlertTriangle, ArrowUpRight, Sparkles, ShieldCheck, Activity,
} from 'lucide-react';
import type { AdminData, Section } from './admin-types';
import { BTN_PRIMARY } from './admin-types';
import Overview from './sections/overview';
import TrafficSection from './sections/traffic';
import MessagesSection from './sections/messages';
import ProjectsSection from './sections/projects';
import SkillsSection from './sections/skills';
import ExperienceSection from './sections/experience';
import TestimonialsSection from './sections/testimonials';
import PostsSection from './sections/posts';
import SettingsSection from './sections/settings';

interface AdminProps extends AdminData { authed: boolean }

const NAV: { id: Section; label: string; icon: typeof Mail; group: 'workspace' | 'content' | 'system' }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'workspace' },
  { id: 'traffic', label: 'Traffic', icon: Activity, group: 'workspace' },
  { id: 'messages', label: 'Inbox', icon: Mail, group: 'workspace' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, group: 'content' },
  { id: 'skills', label: 'Skills', icon: Wrench, group: 'content' },
  { id: 'experience', label: 'Experience', icon: Briefcase, group: 'content' },
  { id: 'testimonials', label: 'Testimonials', icon: Quote, group: 'content' },
  { id: 'posts', label: 'Blog posts', icon: FileText, group: 'content' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'system' },
];
const GROUPS: { id: 'workspace' | 'content' | 'system'; label: string }[] = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'content', label: 'Content' },
  { id: 'system', label: 'System' },
];
const SECTION_TITLES: Record<Section, string> = {
  overview: 'Overview', traffic: 'Traffic', messages: 'Inbox', projects: 'Projects', skills: 'Skills',
  experience: 'Experience', testimonials: 'Testimonials', posts: 'Blog posts', settings: 'Settings',
};

function useAdminTheme() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    setDark(saved ? saved === 'dark' : true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return { dark, toggle: () => setDark((d) => !d) };
}

/* ============================== Login ============================== */
function LoginScreen() {
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const login = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }),
      });
      if (res.ok) { router.refresh(); }
      else { setErr('Incorrect password. Please try again.'); setBusy(false); }
    } catch {
      setErr('Network error — is the server running?'); setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-canvas text-ink relative overflow-hidden">
      {/* Brand side */}
      <section className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 overflow-hidden bg-gradient-to-br from-[#0b0d1a] via-[#0e1024] to-[#131033] text-white">
        <div aria-hidden className="absolute inset-0 opacity-[0.16]" style={{ backgroundImage: 'linear-gradient(rgb(255 255 255/.5) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255/.5) 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
        <div aria-hidden className="absolute -top-32 -end-24 h-96 w-96 rounded-full bg-indigo-600/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -start-20 h-96 w-96 rounded-full bg-cyan-500/25 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="grid place-items-center h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 font-display font-bold text-sm tracking-tight shadow-lg">AM</span>
          <div>
            <p className="font-display font-semibold text-sm leading-tight">Amanj Moezzi</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Admin studio</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300/80 mb-4 flex items-center gap-2"><Sparkles size={13} aria-hidden /> Portfolio control room</p>
          <h1 className="font-display font-bold text-4xl xl:text-5xl leading-[1.08] tracking-tight">
            Your work,<br /><span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">under control.</span>
          </h1>
          <p className="text-white/60 text-sm leading-relaxed mt-5">
            Manage projects, skills, experience, testimonials and articles — and never miss a message from a potential client.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/75">
            {[
              ['Inbox with read tracking & quick reply', <Mail key="m" size={15} aria-hidden />],
              ['Full CRUD for every section of the site', <FolderKanban key="f" size={15} aria-hidden />],
              ['One-click JSON backup of all content', <ShieldCheck key="s" size={15} aria-hidden />],
            ].map(([label, icon]) => (
              <li key={label as string} className="flex items-center gap-3">
                <span className="grid place-items-center h-7 w-7 rounded-lg bg-white/10 text-cyan-300 shrink-0">{icon as React.ReactNode}</span>
                {label as string}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Node.js · System Architecture · © {new Date().getFullYear()}</p>
      </section>

      {/* Form side */}
      <section className="relative flex items-center justify-center px-5 py-14">
        <div aria-hidden className="absolute top-0 start-1/4 h-72 w-72 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
        <div className="relative w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <span className="grid place-items-center h-10 w-10 rounded-2xl bg-gradient-to-br from-accent-soft to-cyan2 text-white font-display font-bold text-sm">AM</span>
            <div>
              <p className="font-display font-semibold text-sm leading-tight">Amanj Moezzi</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Admin studio</p>
            </div>
          </div>
          <span className="grid place-items-center h-12 w-12 rounded-2xl bg-gradient-to-br from-accent-soft to-violet2 text-white shadow-[0_12px_35px_-12px_rgb(var(--accent)/0.8)] mb-5" aria-hidden><Lock size={20} /></span>
          <h2 className="font-display font-bold text-2xl tracking-tight">Welcome back</h2>
          <p className="text-sm text-muted mt-1.5 mb-7">Sign in to manage your portfolio content and inbox.</p>

          <form onSubmit={login} className="space-y-4">
            <div>
              <label htmlFor="admin-pw" className="block text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-1.5">Password</label>
              <div className="relative">
                <input id="admin-pw" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} required autoFocus autoComplete="current-password"
                  placeholder="Enter your admin password"
                  className="w-full rounded-2xl bg-surface/80 border border-line/12 ps-4 pe-12 py-3.5 text-sm outline-none transition-colors focus:border-accent/60 focus:bg-surface"
                  aria-invalid={!!err} aria-describedby={err ? 'admin-err' : undefined} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute end-2 top-1/2 -translate-y-1/2 grid place-items-center h-9 w-9 rounded-xl text-muted hover:text-ink hover:bg-line/10">
                  {show ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
                </button>
              </div>
            </div>
            {err && (
              <p id="admin-err" role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden /> {err}
              </p>
            )}
            <button type="submit" disabled={busy} className={BTN_PRIMARY + ' w-full !py-3.5'}>
              {busy ? <><RefreshCw size={15} className="animate-spin" aria-hidden /> Checking…</> : <><Lock size={15} aria-hidden /> Sign in to dashboard</>}
            </button>
          </form>

          <p className="text-xs text-muted leading-relaxed mt-6 pt-5 border-t border-line/10">
            The password lives in <code className="font-mono text-ink/80">.env.local</code> as <code className="font-mono text-ink/80">ADMIN_PASSWORD</code>.
          </p>
          <a href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline mt-4">
            Back to portfolio <ArrowUpRight size={13} aria-hidden />
          </a>
        </div>
      </section>
    </main>
  );
}

/* ============================== Shell ============================== */
export default function AdminClient(props: AdminProps) {
  const { authed, ...data } = props;
  const router = useRouter();
  const [section, setSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{ id: number; msg: string; type: 'ok' | 'err' } | null>(null);
  const toastId = useRef(0);
  const { dark, toggle } = useAdminTheme();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => { setSidebarOpen(false); }, [section]);

  if (!authed) return <LoginScreen />;

  const notify = (msg: string, type: 'ok' | 'err' = 'ok') => setToast({ id: ++toastId.current, msg, type });
  const refresh = () => router.refresh();
  const manualRefresh = () => { setRefreshing(true); router.refresh(); setTimeout(() => setRefreshing(false), 700); };
  const logout = async () => { await fetch('/api/admin/login', { method: 'DELETE' }); router.refresh(); };
  const unread = data.messages.filter((m) => !m.read).length;
  const displayName = data.settings.name || 'Amanj Moezzi';
  const badgeFor = (id: Section): number | null => {
    if (id === 'messages') return unread || null;
    if (id === 'projects') return data.projects.length;
    if (id === 'skills') return data.skills.length;
    if (id === 'experience') return data.experience.length;
    if (id === 'testimonials') return data.testimonials.length;
    if (id === 'posts') return data.posts.length;
    return null;
  };

  const navBody = (
    <>
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <span className="grid place-items-center h-10 w-10 rounded-2xl bg-gradient-to-br from-accent-soft to-cyan2 text-white font-display font-bold text-[13px] shadow-[0_10px_25px_-10px_rgb(var(--accent)/0.9)]" aria-hidden>AM</span>
        <div className="min-w-0">
          <p className="font-display font-semibold text-sm leading-tight truncate">{displayName}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Admin studio</p>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden ms-auto grid place-items-center h-8 w-8 rounded-lg text-muted hover:text-ink hover:bg-line/10" aria-label="Close menu"><X size={16} aria-hidden /></button>
      </div>

      <nav className="flex-1 overflow-y-auto admin-scroll px-3 pb-4" aria-label="Admin sections">
        {GROUPS.map((g) => (
          <div key={g.id} className="mb-5">
            <p className="px-3 mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/70">{g.label}</p>
            <ul className="space-y-1">
              {NAV.filter((n) => n.group === g.id).map((n) => {
                const active = section === n.id;
                const badge = badgeFor(n.id);
                const Icon = n.icon;
                return (
                  <li key={n.id}>
                    <button onClick={() => setSection(n.id)} aria-current={active ? 'page' : undefined}
                      className={`group w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${active
                        ? 'bg-gradient-to-r from-accent-soft to-violet2 text-white shadow-[0_10px_25px_-12px_rgb(var(--accent)/0.9)]'
                        : 'text-muted hover:text-ink hover:bg-line/[0.06]'}`}>
                      <Icon size={16} aria-hidden className={active ? '' : 'opacity-80 group-hover:opacity-100'} />
                      <span className="flex-1 text-start">{n.label}</span>
                      {badge !== null && (
                        <span className={`min-w-[20px] text-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${active ? 'bg-white/20 text-white' : n.id === 'messages' ? 'bg-accent/15 text-accent' : 'bg-line/10 text-muted'}`}>{badge}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line/10 p-3 space-y-1">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:text-ink hover:bg-line/[0.06] transition-colors">
          <ExternalLink size={16} aria-hidden /> View portfolio
        </a>
        <button onClick={logout} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors">
          <LogOut size={16} aria-hidden /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 start-0 z-40 w-[264px] flex-col border-e border-line/10 bg-surface/55 backdrop-blur-xl">
        {navBody}
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label="Navigation">
          <button aria-label="Close menu" onClick={() => setSidebarOpen(false)} className="admin-fade absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside className="admin-fade relative h-full w-[280px] max-w-[85vw] flex flex-col bg-canvas border-e border-line/10 shadow-2xl">{navBody}</aside>
        </div>
      )}

      <div className="lg:ms-[264px] min-h-screen flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-5 md:px-8 border-b border-line/10 bg-canvas/80 backdrop-blur-xl">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden grid place-items-center h-9 w-9 rounded-xl border border-line/10 bg-surface/60 text-muted hover:text-ink" aria-label="Open menu"><Menu size={17} aria-hidden /></button>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted leading-none">Admin</p>
            <p className="font-display font-semibold text-sm leading-tight mt-1 truncate">{SECTION_TITLES[section]}</p>
          </div>
          <div className="ms-auto flex items-center gap-1.5">
            <button onClick={manualRefresh} className="hidden sm:inline-flex items-center gap-2 rounded-full border border-line/10 bg-surface/60 px-3.5 py-2 text-xs font-medium text-muted hover:text-ink hover:border-accent/40 transition-colors" title="Refresh data">
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} aria-hidden /> Refresh
            </button>
            <button onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className="grid place-items-center h-9 w-9 rounded-xl border border-line/10 bg-surface/60 text-muted hover:text-ink hover:border-accent/40 transition-colors">
              {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
            </button>
            <span className="hidden md:inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-400" title="Connected to the local database">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulseSoft" aria-hidden /> Live
            </span>
            <span className="mx-1 hidden md:block h-6 w-px bg-line/10" aria-hidden />
            <span className="hidden md:grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br from-accent-soft to-cyan2 text-white text-[11px] font-bold" aria-hidden title={displayName}>AM</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 md:px-8 py-6 md:py-8">
          {section === 'overview' && <Overview data={data} onNavigate={setSection} />}
          {section === 'traffic' && <TrafficSection data={data} refresh={refresh} notify={notify} />}
          {section === 'messages' && <MessagesSection data={data} refresh={refresh} notify={notify} />}
          {section === 'projects' && <ProjectsSection data={data} refresh={refresh} notify={notify} />}
          {section === 'skills' && <SkillsSection data={data} refresh={refresh} notify={notify} />}
          {section === 'experience' && <ExperienceSection data={data} refresh={refresh} notify={notify} />}
          {section === 'testimonials' && <TestimonialsSection data={data} refresh={refresh} notify={notify} />}
          {section === 'posts' && <PostsSection data={data} refresh={refresh} notify={notify} />}
          {section === 'settings' && <SettingsSection data={data} refresh={refresh} notify={notify} />}
        </main>

        <footer className="px-5 md:px-8 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 pt-4 text-[11px] text-muted/80 font-mono">
            <span>© {new Date().getFullYear()} {displayName} — Admin studio</span>
            <span>Local SQLite · data/portfolio.db</span>
          </div>
        </footer>
      </div>

      {/* Toast */}
      {toast && (
        <div key={toast.id} role="status" aria-live="polite"
          className="admin-toast fixed bottom-6 end-6 z-[200] flex items-center gap-3 rounded-2xl border border-line/12 bg-surface px-4 py-3 text-sm font-medium text-ink shadow-2xl">
          <span className={`grid place-items-center h-7 w-7 rounded-lg ${toast.type === 'ok' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`} aria-hidden>
            {toast.type === 'ok' ? <Check size={15} /> : <AlertTriangle size={15} />}
          </span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
