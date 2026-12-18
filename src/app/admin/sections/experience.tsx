'use client';
import { useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Briefcase } from 'lucide-react';
import type { ExperienceItem } from '@/lib/db';
import type { SectionProps } from '../admin-types';
import { api, IN, BTN_PRIMARY, BTN_GHOST, BTN_ICON } from '../admin-types';
import { SectionHeader, EmptyState, Drawer, ConfirmDialog, Field, SaveButton } from '../admin-ui';

interface Draft {
  role: string; roleFa: string; company: string; period: string; periodFa: string;
  description: string; descriptionFa: string; sort: number;
}
const blank: Draft = { role: '', roleFa: '', company: '', period: '', periodFa: '', description: '', descriptionFa: '', sort: 0 };

export default function ExperienceSection({ data, refresh, notify }: SectionProps) {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<ExperienceItem | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const openNew = () => { setDraft({ ...blank, sort: data.experience.length }); setEditing('new'); };
  const openEdit = (e: ExperienceItem) => {
    setDraft({ role: e.role, roleFa: e.roleFa, company: e.company, period: e.period, periodFa: e.periodFa, description: e.description, descriptionFa: e.descriptionFa, sort: e.sort });
    setEditing(e.id);
  };

  const save = async (ev: FormEvent) => {
    ev.preventDefault(); setBusy(true);
    try {
      if (editing === 'new') await api('/api/admin/experience', 'POST', draft);
      else await api('/api/admin/experience', 'PUT', { id: editing, ...draft });
      setEditing(null); refresh(); notify(editing === 'new' ? 'Role added' : 'Role updated');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/experience?id=${toDelete.id}`, 'DELETE');
      setToDelete(null); refresh(); notify('Role removed');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <SectionHeader title="Experience" sub={`${data.experience.length} roles on your career timeline`}
        actions={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add role</button>} />

      {data.experience.length === 0 ? (
        <EmptyState icon={<Briefcase size={20} />} title="No experience entries" text="Add the roles that tell your professional story."
          action={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add role</button>} />
      ) : (
        <ol className="relative space-y-4 ps-5 md:ps-7 before:absolute before:start-0 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-accent/50 before:via-line/15 before:to-transparent">
          {data.experience.map((e, i) => (
            <li key={e.id} className="relative">
              <span aria-hidden className="absolute -start-5 md:-start-7 top-6 grid place-items-center h-3 w-3 rounded-full bg-accent ring-4 ring-canvas" />
              <article className="glass rounded-3xl p-5 md:p-6">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="grid place-items-center h-9 w-9 rounded-xl bg-accent/10 text-accent font-mono text-xs font-bold shrink-0" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <h3 className="font-display font-semibold text-[15px] text-ink">{e.role}</h3>
                      <span className="text-accent text-sm font-medium">@ {e.company}</span>
                      <span className="text-[11px] font-mono text-muted sm:ms-auto">{e.period}</span>
                    </div>
                    {e.description && <p className="text-sm text-muted leading-relaxed mt-2">{e.description}</p>}
                    {e.descriptionFa && <p dir="rtl" className="text-[13px] text-muted/80 leading-relaxed mt-1.5 font-fa">{e.descriptionFa}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 ms-auto sm:ms-0">
                    <button onClick={() => openEdit(e)} aria-label={`Edit ${e.role}`} className={BTN_ICON}><Pencil size={15} aria-hidden /></button>
                    <button onClick={() => setToDelete(e)} aria-label={`Delete ${e.role}`} className={`${BTN_ICON} hover:!text-rose-400 hover:!border-rose-400/40`}><Trash2 size={15} aria-hidden /></button>
                  </div>
                </div>
                <p className="mt-3 pt-3 border-t border-line/10 text-[11px] font-mono text-muted">Sort order: {e.sort} · {e.roleFa || 'No Persian title'}</p>
              </article>
            </li>
          ))}
        </ol>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} wide title={editing === 'new' ? 'Add role' : 'Edit role'} subtitle="Lower sort numbers appear first on the timeline.">
        <form onSubmit={save} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Role (EN)" htmlFor="e-role"><input id="e-role" required className={IN} value={draft.role} onChange={(e) => set('role', e.target.value)} /></Field>
            <Field label="Role (FA)" htmlFor="e-roleFa"><input id="e-roleFa" dir="rtl" className={IN} value={draft.roleFa} onChange={(e) => set('roleFa', e.target.value)} /></Field>
            <Field label="Company" htmlFor="e-company"><input id="e-company" required className={IN} value={draft.company} onChange={(e) => set('company', e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Period (EN)" htmlFor="e-period"><input id="e-period" required className={IN} value={draft.period} onChange={(e) => set('period', e.target.value)} placeholder="2023 — Present" /></Field>
              <Field label="Period (FA)" htmlFor="e-periodFa"><input id="e-periodFa" dir="rtl" className={IN} value={draft.periodFa} onChange={(e) => set('periodFa', e.target.value)} /></Field>
            </div>
          </div>
          <Field label="Description (EN)" htmlFor="e-desc"><textarea id="e-desc" rows={3} className={IN} value={draft.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Description (FA)" htmlFor="e-descFa"><textarea id="e-descFa" dir="rtl" rows={3} className={IN} value={draft.descriptionFa} onChange={(e) => set('descriptionFa', e.target.value)} /></Field>
          <Field label="Sort order" htmlFor="e-sort" className="max-w-[160px]"><input id="e-sort" type="number" className={IN} value={draft.sort} onChange={(e) => set('sort', Number(e.target.value) || 0)} /></Field>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>Cancel</button>
            <SaveButton busy={busy} label={editing === 'new' ? 'Add role' : 'Save changes'} />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog open={!!toDelete} title="Delete this role?" message={toDelete ? `“${toDelete.role} at ${toDelete.company}” will be removed from your timeline.` : ''} busy={busy} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </div>
  );
}
