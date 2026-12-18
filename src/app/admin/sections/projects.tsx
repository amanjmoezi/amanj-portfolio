'use client';
import { useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, Star, FolderKanban, Link2 } from 'lucide-react';
import type { Project } from '@/lib/db';
import type { SectionProps } from '../admin-types';
import { api, PROJECT_GRADIENTS, IN, BTN_PRIMARY, BTN_GHOST, BTN_ICON } from '../admin-types';
import { SectionHeader, EmptyState, Drawer, ConfirmDialog, Field, SaveButton } from '../admin-ui';

interface Draft {
  title: string; titleFa: string; description: string; descriptionFa: string;
  tags: string; gradient: string; link: string; year: number; featured: boolean;
}
const blank: Draft = { title: '', titleFa: '', description: '', descriptionFa: '', tags: '', gradient: 'indigo', link: '#', year: new Date().getFullYear(), featured: false };

export default function ProjectsSection({ data, refresh, notify }: SectionProps) {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [starBusy, setStarBusy] = useState<number | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const openNew = () => { setDraft({ ...blank, year: new Date().getFullYear() }); setEditing('new'); };
  const openEdit = (p: Project) => {
    setDraft({
      title: p.title, titleFa: p.titleFa, description: p.description, descriptionFa: p.descriptionFa,
      tags: p.tags, gradient: p.gradient, link: p.link, year: p.year, featured: !!p.featured,
    });
    setEditing(p.id);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing === 'new') await api('/api/admin/projects', 'POST', draft);
      else await api('/api/admin/projects', 'PUT', { id: editing, ...draft });
      setEditing(null);
      refresh();
      notify(editing === 'new' ? 'Project created' : 'Project updated');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const toggleFeatured = async (p: Project) => {
    setStarBusy(p.id);
    try {
      await api('/api/admin/projects', 'PUT', { id: p.id, featured: !p.featured });
      refresh();
      notify(p.featured ? 'Removed from featured' : 'Marked as featured');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setStarBusy(null); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/projects?id=${toDelete.id}`, 'DELETE');
      setToDelete(null); refresh(); notify('Project deleted');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <SectionHeader
        title="Projects"
        sub={`${data.projects.length} case studies · ${data.projects.filter((p) => p.featured).length} featured`}
        actions={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> New project</button>}
      />

      {data.projects.length === 0 ? (
        <EmptyState icon={<FolderKanban size={20} />} title="No projects yet" text="Add your first case study to showcase it on the portfolio."
          action={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> New project</button>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {data.projects.map((p) => (
            <article key={p.id} className="glass rounded-3xl overflow-hidden flex flex-col">
              <div className={`relative h-24 bg-gradient-to-br ${PROJECT_GRADIENTS[p.gradient] ?? PROJECT_GRADIENTS.indigo}`}>
                <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgb(255 255 255/.6) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255/.6) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
                <span className="absolute bottom-3 start-4 font-display font-bold text-white text-lg drop-shadow">{p.title}</span>
                <span className="absolute top-3 end-4 font-mono text-[10px] tracking-widest text-white/75">{p.year}</span>
              </div>
              <div className="p-5 flex flex-col gap-3 flex-1">
                <p className="text-sm text-muted leading-relaxed line-clamp-3">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.split(',').map((t) => t.trim()).filter(Boolean).map((t) => (
                    <span key={t} className="rounded-full bg-accent/10 text-accent px-2.5 py-0.5 text-[11px] font-medium">{t}</span>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-3 mt-auto border-t border-line/10">
                  <span className="text-[11px] font-mono text-muted inline-flex items-center gap-1.5 truncate"><Link2 size={12} aria-hidden /> {p.link === '#' ? 'No link' : p.link}</span>
                  <div className="ms-auto flex items-center gap-1.5">
                    <button onClick={() => toggleFeatured(p)} disabled={starBusy === p.id} aria-label={p.featured ? 'Unfeature project' : 'Feature project'} title={p.featured ? 'Featured' : 'Not featured'}
                      className={`${BTN_ICON} ${p.featured ? '!text-amber-400 !border-amber-400/40 !bg-amber-400/10' : ''}`}>
                      <Star size={15} fill={p.featured ? 'currentColor' : 'none'} aria-hidden />
                    </button>
                    <button onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`} className={BTN_ICON}><Pencil size={15} aria-hidden /></button>
                    <button onClick={() => setToDelete(p)} aria-label={`Delete ${p.title}`} className={`${BTN_ICON} hover:!text-rose-400 hover:!border-rose-400/40`}><Trash2 size={15} aria-hidden /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} wide
        title={editing === 'new' ? 'New project' : 'Edit project'} subtitle="Bilingual fields power the English and Persian versions of the site.">
        <form onSubmit={save} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Title (EN)" htmlFor="p-title"><input id="p-title" className={IN} required value={draft.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Title (FA)" htmlFor="p-titleFa"><input id="p-titleFa" dir="rtl" className={IN} value={draft.titleFa} onChange={(e) => set('titleFa', e.target.value)} /></Field>
          </div>
          <Field label="Description (EN)" htmlFor="p-desc"><textarea id="p-desc" required rows={3} className={IN} value={draft.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Description (FA)" htmlFor="p-descFa"><textarea id="p-descFa" dir="rtl" rows={3} className={IN} value={draft.descriptionFa} onChange={(e) => set('descriptionFa', e.target.value)} /></Field>
          <Field label="Tags" htmlFor="p-tags" hint="Comma separated — e.g. Node.js, Redis, MongoDB"><input id="p-tags" className={IN} value={draft.tags} onChange={(e) => set('tags', e.target.value)} /></Field>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Gradient" htmlFor="p-gradient">
              <select id="p-gradient" className={IN} value={draft.gradient} onChange={(e) => set('gradient', e.target.value)}>
                {Object.keys(PROJECT_GRADIENTS).map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Year" htmlFor="p-year"><input id="p-year" type="number" min={1990} max={2100} className={IN} value={draft.year} onChange={(e) => set('year', Number(e.target.value) || 2024)} /></Field>
            <Field label="Link" htmlFor="p-link"><input id="p-link" className={IN} value={draft.link} onChange={(e) => set('link', e.target.value)} /></Field>
          </div>
          <label className="flex items-center gap-3 rounded-2xl border border-line/10 bg-surface/50 px-4 py-3 cursor-pointer">
            <input type="checkbox" checked={draft.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-[rgb(var(--accent))]" />
            <span className="text-sm text-ink">Feature this project <span className="text-muted block text-xs">Featured projects are highlighted on the homepage.</span></span>
          </label>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>Cancel</button>
            <SaveButton busy={busy} label={editing === 'new' ? 'Create project' : 'Save changes'} />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog open={!!toDelete} title="Delete this project?" message={toDelete ? `“${toDelete.title}” will be permanently removed from the portfolio.` : ''} busy={busy} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </div>
  );
}
