'use client';
import { useState, FormEvent } from 'react';
import { Plus, Pencil, Trash2, FileText, ExternalLink, CalendarDays, Clock } from 'lucide-react';
import type { BlogPost } from '@/lib/db';
import type { SectionProps } from '../admin-types';
import { api, IN, BTN_PRIMARY, BTN_GHOST, BTN_ICON } from '../admin-types';
import { SectionHeader, EmptyState, Drawer, ConfirmDialog, Field, SaveButton } from '../admin-ui';

interface Draft {
  slug: string; title: string; titleFa: string; excerpt: string; excerptFa: string;
  content: string; contentFa: string; tags: string; publishedAt: string; readingMins: number;
}
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
const blank = (): Draft => ({
  slug: '', title: '', titleFa: '', excerpt: '', excerptFa: '', content: '', contentFa: '',
  tags: '', publishedAt: new Date().toISOString().slice(0, 10), readingMins: 5,
});

export default function PostsSection({ data, refresh, notify }: SectionProps) {
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<BlogPost | null>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const openNew = () => { setDraft(blank()); setEditing('new'); };
  const openEdit = (p: BlogPost) => {
    setDraft({
      slug: p.slug, title: p.title, titleFa: p.titleFa, excerpt: p.excerpt, excerptFa: p.excerptFa,
      content: p.content, contentFa: p.contentFa, tags: p.tags, publishedAt: p.publishedAt, readingMins: p.readingMins,
    });
    setEditing(p.id);
  };

  const onTitle = (v: string) => setDraft((d) => ({ ...d, title: v, slug: editing === 'new' ? slugify(v) : d.slug }));

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing === 'new') await api('/api/admin/posts', 'POST', draft);
      else await api('/api/admin/posts', 'PUT', { id: editing, ...draft });
      setEditing(null); refresh(); notify(editing === 'new' ? 'Post published' : 'Post updated');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed to save', 'err'); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/posts?id=${toDelete.id}`, 'DELETE');
      setToDelete(null); refresh(); notify('Post deleted');
    } catch (err) { notify(err instanceof Error ? err.message : 'Failed', 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <SectionHeader title="Blog" sub={`${data.posts.length} published article${data.posts.length === 1 ? '' : 's'}`}
        actions={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> New post</button>} />

      {data.posts.length === 0 ? (
        <EmptyState icon={<FileText size={20} />} title="No posts yet" text="Share your thinking on architecture, performance and backend craft."
          action={<button onClick={openNew} className={BTN_PRIMARY}><Plus size={15} aria-hidden /> New post</button>} />
      ) : (
        <ul className="space-y-3">
          {data.posts.map((p) => (
            <li key={p.id} className="glass rounded-3xl p-5 md:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <span className="grid place-items-center h-11 w-11 rounded-2xl bg-fuchsia-500/12 text-fuchsia-400 shrink-0" aria-hidden><FileText size={19} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold text-[15px] text-ink leading-snug">{p.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] font-mono text-muted">
                    <span className="inline-flex items-center gap-1"><CalendarDays size={11} aria-hidden /> {p.publishedAt}</span>
                    <span className="inline-flex items-center gap-1"><Clock size={11} aria-hidden /> {p.readingMins} min read</span>
                    <span className="text-accent">/blog/{p.slug}</span>
                  </div>
                  <p className="text-sm text-muted leading-relaxed mt-2 line-clamp-2">{p.excerpt}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.tags.split(',').map((t) => t.trim()).filter(Boolean).map((t) => (
                      <span key={t} className="rounded-full bg-line/10 text-muted px-2.5 py-0.5 text-[11px]">{t}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" aria-label={`Open ${p.title} on site`} className={BTN_ICON}><ExternalLink size={15} aria-hidden /></a>
                  <button onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`} className={BTN_ICON}><Pencil size={15} aria-hidden /></button>
                  <button onClick={() => setToDelete(p)} aria-label={`Delete ${p.title}`} className={`${BTN_ICON} hover:!text-rose-400 hover:!border-rose-400/40`}><Trash2 size={15} aria-hidden /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Drawer open={editing !== null} onClose={() => setEditing(null)} wide title={editing === 'new' ? 'New post' : 'Edit post'} subtitle="Markdown is supported in the content fields (headings, lists, bold, code).">
        <form onSubmit={save} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Title (EN)" htmlFor="b-title"><input id="b-title" required className={IN} value={draft.title} onChange={(e) => onTitle(e.target.value)} /></Field>
            <Field label="Title (FA)" htmlFor="b-titleFa"><input id="b-titleFa" dir="rtl" className={IN} value={draft.titleFa} onChange={(e) => set('titleFa', e.target.value)} /></Field>
          </div>
          <Field label="Slug" htmlFor="b-slug" hint="URL segment — lowercase letters, numbers and hyphens">
            <input id="b-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className={IN + ' font-mono text-xs'} value={draft.slug} onChange={(e) => set('slug', e.target.value)} />
          </Field>
          <Field label="Excerpt (EN)" htmlFor="b-excerpt"><textarea id="b-excerpt" required rows={2} className={IN} value={draft.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></Field>
          <Field label="Excerpt (FA)" htmlFor="b-excerptFa"><textarea id="b-excerptFa" dir="rtl" rows={2} className={IN} value={draft.excerptFa} onChange={(e) => set('excerptFa', e.target.value)} /></Field>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Tags" htmlFor="b-tags" className="sm:col-span-1"><input id="b-tags" className={IN} value={draft.tags} onChange={(e) => set('tags', e.target.value)} placeholder="Node.js,Redis" /></Field>
            <Field label="Published at" htmlFor="b-date"><input id="b-date" type="date" required className={IN} value={draft.publishedAt} onChange={(e) => set('publishedAt', e.target.value)} /></Field>
            <Field label="Reading time (min)" htmlFor="b-mins"><input id="b-mins" type="number" min={1} max={120} className={IN} value={draft.readingMins} onChange={(e) => set('readingMins', Number(e.target.value) || 5)} /></Field>
          </div>
          <Field label="Content (EN) — Markdown" htmlFor="b-content"><textarea id="b-content" required rows={8} className={IN + ' font-mono text-xs leading-relaxed'} value={draft.content} onChange={(e) => set('content', e.target.value)} /></Field>
          <Field label="Content (FA) — Markdown" htmlFor="b-contentFa"><textarea id="b-contentFa" dir="rtl" rows={8} className={IN + ' font-mono text-xs leading-relaxed'} value={draft.contentFa} onChange={(e) => set('contentFa', e.target.value)} /></Field>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>Cancel</button>
            <SaveButton busy={busy} label={editing === 'new' ? 'Publish post' : 'Save changes'} />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog open={!!toDelete} title="Delete this post?" message={toDelete ? `“${toDelete.title}” and its /blog/${toDelete.slug} page will be permanently removed.` : ''} busy={busy} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
    </div>
  );
}
