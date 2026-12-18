'use client';
import { useMemo, useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Wrench } from 'lucide-react';
import type { Skill } from '@/lib/db';
import type { SectionProps } from '../admin-types';
import { api, IN, BTN_PRIMARY, BTN_GHOST } from '../admin-types';
import { SectionHeader, EmptyState, Drawer, ConfirmDialog, Field, SaveButton } from '../admin-ui';

interface Draft { name: string; category: string; level: number }
const blank: Draft = { name: '', category: 'Backend', level: 85 };

export default function SkillsSection({ data, refresh, notify }: SectionProps) {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Skill | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of data.skills) {
      const list = map.get(s.category) ?? [];
      list.push(s); map.set(s.category, list);
    }
    return Array.from(map.entries());
  }, [data.skills]);

  const openNew = () => { setDraft(blank); setEditing('new'); };
  const openEdit = (s: Skill) => { setDraft({ name: s.name, category: s.category, level: s.level }); setEditing(s.id); };

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing === 'new') await api('/api/admin/skills', 'POST', draft);
      else await api('/api/admin/skills', 'PUT', { id: editing, ...draft });
      setEditing(null); refresh(); notify(editing === 'new' ? 'Skill added' : 'Skill updated');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/skills?id=${toDelete.id}`, 'DELETE');
      setToDelete(null); refresh(); notify('Skill removed');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <SectionHeader title="Skills" sub={`${data.skills.length} skills across ${grouped.length} categories`}
        actions={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add skill</button>} />

      {data.skills.length === 0 ? (
        <EmptyState icon={<Wrench size={20} />} title="No skills yet" text="List the tools and technologies you work with and how confident you are in each."
          action={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add skill</button>} />
      ) : (
        <div className="space-y-5">
          {grouped.map(([category, items]) => (
            <section key={category} className="glass rounded-3xl p-5 md:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="font-display font-semibold text-[15px] text-ink">{category}</h2>
                <span className="text-[11px] font-mono text-muted">{items.length} skill{items.length === 1 ? '' : 's'}</span>
              </div>
              <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
                {items.map((s) => (
                  <li key={s.id} className="group">
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="text-sm font-medium text-ink/90 truncate">{s.name}</span>
                      <span className="ms-auto text-xs font-mono tabular-nums text-muted">{s.level}%</span>
                      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`} className="grid place-items-center h-7 w-7 rounded-lg text-muted hover:text-ink hover:bg-line/10"><Pencil size={13} aria-hidden /></button>
                        <button onClick={() => setToDelete(s)} aria-label={`Delete ${s.name}`} className="grid place-items-center h-7 w-7 rounded-lg text-muted hover:text-rose-400 hover:bg-rose-500/10"><Trash2 size={13} aria-hidden /></button>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-line/10 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent-soft via-accent to-cyan2" style={{ width: `${s.level}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add skill' : 'Edit skill'} subtitle="Skills are grouped by category on the homepage.">
        <form onSubmit={save} className="space-y-5">
          <Field label="Skill name" htmlFor="s-name"><input id="s-name" required className={IN} value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Redis" /></Field>
          <Field label="Category" htmlFor="s-cat" hint="Existing: Backend, Data, Architecture, DevOps — or type a new one">
            <input id="s-cat" required list="skill-cats" className={IN} value={draft.category} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} />
            <datalist id="skill-cats">{Array.from(new Set(['Backend', 'Data', 'Architecture', 'DevOps', ...data.skills.map((s) => s.category)])).map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label={`Proficiency — ${draft.level}%`} htmlFor="s-level">
            <input id="s-level" type="range" min={0} max={100} step={1} value={draft.level} onChange={(e) => setDraft((d) => ({ ...d, level: Number(e.target.value) }))} className="w-full accent-[rgb(var(--accent))]" />
            <div className="mt-2 h-2 rounded-full bg-line/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-accent-soft to-cyan2 transition-all" style={{ width: `${draft.level}%` }} /></div>
          </Field>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>Cancel</button>
            <SaveButton busy={busy} label={editing === 'new' ? 'Add skill' : 'Save changes'} />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog open={!!toDelete} title="Remove this skill?" message={toDelete ? `“${toDelete.name}” will be removed from your stack.` : ''} busy={busy} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </div>
  );
}
