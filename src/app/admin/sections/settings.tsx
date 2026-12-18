'use client';
import { useState, FormEvent } from 'react';
import { Save, Download, ShieldCheck, User, Database, Globe, Activity, Trash2 } from 'lucide-react';
import type { SectionProps } from '../admin-types';
import { api, IN, BTN_PRIMARY, BTN_GHOST } from '../admin-types';
import { Field, ConfirmDialog } from '../admin-ui';

const FIELDS: { key: string; label: string; placeholder: string; rtl?: boolean; full?: boolean; textarea?: boolean }[] = [
  { key: 'name', label: 'Full name (EN)', placeholder: 'Amanj Moezzi' },
  { key: 'nameFa', label: 'Full name (FA)', placeholder: 'آمانج معزی', rtl: true },
  { key: 'role', label: 'Role / title (EN)', placeholder: 'Senior Backend Engineer' },
  { key: 'roleFa', label: 'Role / title (FA)', placeholder: 'مهندس ارشد بک‌اند', rtl: true },
  { key: 'email', label: 'Contact email', placeholder: 'hello@amanjmoezi.dev' },
  { key: 'location', label: 'Location / timezone', placeholder: 'Remote · UTC+3:30' },
  { key: 'available', label: 'Availability banner', placeholder: 'Available for select projects', full: true },
  { key: 'bio', label: 'Short bio (EN)', placeholder: 'Backend engineer focused on Node.js and distributed systems…', full: true, textarea: true },
  { key: 'bioFa', label: 'Short bio (FA)', placeholder: 'مهندس بک‌اند با تمرکز بر Node.js و سیستم‌های توزیع‌شده…', rtl: true, full: true, textarea: true },
];

export default function SettingsSection({ data, refresh, notify }: SectionProps) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    FIELDS.forEach((f) => { init[f.key] = data.settings[f.key] ?? ''; });
    return init;
  });
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await api('/api/admin/settings', 'PUT', values);
      refresh(); notify('Settings saved');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const clearTraffic = async () => {
    setClearing(true);
    try {
      await api('/api/admin/analytics', 'DELETE');
      setConfirmClear(false); refresh(); notify('Traffic history cleared');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to clear traffic', 'err'); }
    finally { setClearing(false); }
  };

  const exportBackup = () => {
    const payload = { exportedAt: new Date().toISOString(), ...data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amanj-moezzi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    notify('Backup JSON downloaded');
  };

  const stats = [
    { label: 'Projects', value: data.projects.length },
    { label: 'Skills', value: data.skills.length },
    { label: 'Experience', value: data.experience.length },
    { label: 'Testimonials', value: data.testimonials.length },
    { label: 'Blog posts', value: data.posts.length },
    { label: 'Messages', value: data.messages.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-[1.75rem] tracking-tight text-ink">Settings</h1>
          <p className="text-sm text-muted mt-1">Profile details, data backup and session security.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <form onSubmit={save} className="lg:col-span-2 glass rounded-3xl p-5 md:p-6">
          <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-5">
            <User size={16} className="text-accent" aria-hidden /> Site profile
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FIELDS.map((f) => (
              <Field key={f.key} label={f.label} htmlFor={`set-${f.key}`} className={f.full ? 'sm:col-span-2' : undefined}>
                {f.textarea ? (
                  <textarea id={`set-${f.key}`} dir={f.rtl ? 'rtl' : undefined} rows={3} className={IN} placeholder={f.placeholder}
                    value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
                ) : (
                  <input id={`set-${f.key}`} dir={f.rtl ? 'rtl' : undefined} className={IN} placeholder={f.placeholder}
                    value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
                )}
              </Field>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2.5 mt-6 pt-5 border-t border-line/10">
            <button type="button" onClick={() => { const reset: Record<string, string> = {}; FIELDS.forEach((f) => { reset[f.key] = data.settings[f.key] ?? ''; }); setValues(reset); }} className={BTN_GHOST}>Reset</button>
            <button type="submit" disabled={busy} className={BTN_PRIMARY}><Save size={15} aria-hidden /> {busy ? 'Saving…' : 'Save settings'}</button>
          </div>
        </form>

        <div className="space-y-4">
          <section className="glass rounded-3xl p-5 md:p-6">
            <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-1.5">
              <Database size={16} className="text-accent" aria-hidden /> Data backup
            </h2>
            <p className="text-xs text-muted leading-relaxed mb-4">Download every record as a single JSON file — projects, skills, experience, testimonials, posts, messages and settings.</p>
            <button onClick={exportBackup} className={BTN_GHOST + ' w-full'}>
              <Download size={15} aria-hidden /> Export backup (.json)
            </button>
            <dl className="grid grid-cols-2 gap-2 mt-4">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-surface/50 border border-line/10 px-3 py-2">
                  <dt className="text-[10px] font-mono uppercase tracking-wider text-muted">{s.label}</dt>
                  <dd className="font-display font-bold text-lg tabular-nums text-ink leading-tight">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="glass rounded-3xl p-5 md:p-6">
            <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-1.5">
              <ShieldCheck size={16} className="text-accent" aria-hidden /> Session & security
            </h2>
            <ul className="space-y-2.5 text-xs text-muted leading-relaxed mt-3">
              <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden /> Password is read from <code className="font-mono text-ink/80">ADMIN_PASSWORD</code> in <code className="font-mono text-ink/80">.env.local</code>.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden /> The session cookie is HTTP-only and expires after 8 hours.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden /> The cookie stores a SHA-256 hash — never the password itself.</li>
            </ul>
          </section>

          <section className="glass rounded-3xl p-5 md:p-6">
            <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-1.5">
              <Activity size={16} className="text-accent" aria-hidden /> Traffic history
            </h2>
            <p className="text-xs text-muted leading-relaxed mb-4">Remove every recorded visit, including aggregated country, source and engagement data. This cannot be undone.</p>
            <button onClick={() => setConfirmClear(true)} className="w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors">
              <Trash2 size={15} aria-hidden /> Clear traffic history
            </button>
          </section>

          <section className="glass rounded-3xl p-5 md:p-6">
            <h2 className="font-display font-semibold text-[15px] text-ink flex items-center gap-2 mb-1.5">
              <Globe size={16} className="text-accent" aria-hidden /> Portfolio
            </h2>
            <p className="text-xs text-muted leading-relaxed mb-4">Open the public site to preview changes as visitors see them.</p>
            <a href="/" target="_blank" rel="noreferrer" className={BTN_GHOST + ' w-full'}>Open portfolio</a>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all traffic history?"
        message="Every recorded page view, source, country and engagement metric will be permanently deleted."
        busy={clearing}
        onCancel={() => setConfirmClear(false)}
        onConfirm={clearTraffic}
      />
    </div>
  );
}
