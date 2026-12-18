'use client';
import { useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Quote } from 'lucide-react';
import type { Testimonial } from '@/lib/db';
import type { SectionProps } from '../admin-types';
import { api, IN, BTN_PRIMARY, BTN_GHOST, BTN_ICON, initials, avatarGradient } from '../admin-types';
import { SectionHeader, EmptyState, Drawer, ConfirmDialog, Field, SaveButton } from '../admin-ui';

interface Draft { quote: string; quoteFa: string; author: string; authorFa: string; role: string; roleFa: string }
const blank: Draft = { quote: '', quoteFa: '', author: '', authorFa: '', role: '', roleFa: '' };

export default function TestimonialsSection({ data, refresh, notify }: SectionProps) {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const openNew = () => { setDraft(blank); setEditing('new'); };
  const openEdit = (t: Testimonial) => {
    setDraft({ quote: t.quote, quoteFa: t.quoteFa, author: t.author, authorFa: t.authorFa, role: t.role, roleFa: t.roleFa });
    setEditing(t.id);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing === 'new') await api('/api/admin/testimonials', 'POST', draft);
      else await api('/api/admin/testimonials', 'PUT', { id: editing, ...draft });
      setEditing(null); refresh(); notify(editing === 'new' ? 'Testimonial added' : 'Testimonial updated');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/testimonials?id=${toDelete.id}`, 'DELETE');
      setToDelete(null); refresh(); notify('Testimonial removed');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <SectionHeader title="Testimonials" sub={`${data.testimonials.length} client quotes shown on the homepage`}
        actions={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add testimonial</button>} />

      {data.testimonials.length === 0 ? (
        <EmptyState icon={<Quote size={20} />} title="No testimonials yet" text="Add kind words from clients or teammates to build trust."
          action={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> Add testimonial</button>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {data.testimonials.map((t) => (
            <article key={t.id} className="glass rounded-3xl p-5 md:p-6 flex flex-col">
              <Quote size={22} className="text-accent/60 mb-3" aria-hidden />
              <p className="text-sm text-ink/90 leading-relaxed flex-1">“{t.quote}”</p>
              {t.quoteFa && <p dir="rtl" className="text-[13px] text-muted leading-relaxed mt-3 pt-3 border-t border-line/10 font-fa">«{t.quoteFa}»</p>}
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-line/10">
                <span className={`grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br ${avatarGradient(t.author)} text-white text-xs font-bold shrink-0`} aria-hidden>{initials(t.author)}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink truncate">{t.author}</p>
                  <p className="text-xs text-muted truncate">{t.role}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => openEdit(t)} aria-label={`Edit testimonial from ${t.author}`} className={BTN_ICON}><Pencil size={15} aria-hidden /></button>
                  <button onClick={() => setToDelete(t)} aria-label={`Delete testimonial from ${t.author}`} className={`${BTN_ICON} hover:!text-rose-400 hover:!border-rose-400/40`}><Trash2 size={15} aria-hidden /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} wide title={editing === 'new' ? 'Add testimonial' : 'Edit testimonial'} subtitle="Keep quotes short and specific — they read best as cards.">
        <form onSubmit={save} className="space-y-5">
          <Field label="Quote (EN)" htmlFor="t-quote"><textarea id="t-quote" required rows={3} className={IN} value={draft.quote} onChange={(e) => set('quote', e.target.value)} /></Field>
          <Field label="Quote (FA)" htmlFor="t-quoteFa"><textarea id="t-quoteFa" dir="rtl" rows={3} className={IN} value={draft.quoteFa} onChange={(e) => set('quoteFa', e.target.value)} /></Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Author (EN)" htmlFor="t-author"><input id="t-author" required className={IN} value={draft.author} onChange={(e) => set('author', e.target.value)} /></Field>
            <Field label="Author (FA)" htmlFor="t-authorFa"><input id="t-authorFa" dir="rtl" className={IN} value={draft.authorFa} onChange={(e) => set('authorFa', e.target.value)} /></Field>
            <Field label="Role / company (EN)" htmlFor="t-role"><input id="t-role" required className={IN} value={draft.role} onChange={(e) => set('role', e.target.value)} placeholder="CTO, Acme" /></Field>
            <Field label="Role / company (FA)" htmlFor="t-roleFa"><input id="t-roleFa" dir="rtl" className={IN} value={draft.roleFa} onChange={(e) => set('roleFa', e.target.value)} /></Field>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>Cancel</button>
            <SaveButton busy={busy} label={editing === 'new' ? 'Add testimonial' : 'Save changes'} />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog open={!!toDelete} title="Delete this testimonial?" message={toDelete ? `The quote from ${toDelete.author} will be permanently removed.` : ''} busy={busy} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </div>
  );
}
