'use client';
import { useMemo, useState } from 'react';
import { Mail, MailOpen, Search, Trash2, Reply, Inbox, CheckCheck } from 'lucide-react';
import type { SectionProps } from '../admin-types';
import { api, timeAgo, fmtDateTime, initials, avatarGradient, IN, BTN_GHOST } from '../admin-types';
import { SectionHeader, EmptyState, ConfirmDialog } from '../admin-ui';
import type { ContactMessage } from '@/lib/db';

export default function MessagesSection({ data, refresh, notify }: SectionProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);

  const unread = data.messages.filter((m) => !m.read).length;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.messages.filter((m) => {
      if (filter === 'unread' && m.read) return false;
      if (!q) return true;
      return [m.name, m.email, m.subject ?? '', m.message].some((v) => v.toLowerCase().includes(q));
    });
  }, [data.messages, query, filter]);

  const toggleRead = async (m: ContactMessage) => {
    setBusyId(m.id);
    try {
      await api('/api/admin/messages', 'PATCH', { id: m.id, read: !m.read });
      refresh();
      notify(m.read ? 'Marked as unread' : 'Marked as read');
    } catch (e) { notify(e instanceof Error ? e.message : 'Failed', 'err'); }
    finally { setBusyId(null); }
  };

  const markAll = async () => {
    setMarkingAll(true);
    try {
      await Promise.all(data.messages.filter((m) => !m.read).map((m) => api('/api/admin/messages', 'PATCH', { id: m.id, read: true })));
      refresh();
      notify('All messages marked as read');
    } catch (e) { notify(e instanceof Error ? e.message : 'Failed', 'err'); }
    finally { setMarkingAll(false); }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusyId(toDelete.id);
    try {
      await api(`/api/admin/messages?id=${toDelete.id}`, 'DELETE');
      notify('Message deleted');
      setToDelete(null);
      refresh();
    } catch (e) { notify(e instanceof Error ? e.message : 'Failed', 'err'); }
    finally { setBusyId(null); }
  };

  return (
    <div>
      <SectionHeader
        title="Inbox"
        sub={`${data.messages.length} message${data.messages.length === 1 ? '' : 's'} · ${unread} unread`}
        actions={unread > 0 && (
          <button onClick={markAll} disabled={markingAll} className={BTN_GHOST}>
            <CheckCheck size={15} aria-hidden /> {markingAll ? 'Marking…' : 'Mark all read'}
          </button>
        )}
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden />
          <label htmlFor="msg-search" className="sr-only">Search messages</label>
          <input id="msg-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, subject or text…" className={`${IN} ps-10`} />
        </div>
        <div className="inline-flex rounded-xl border border-line/12 bg-surface/60 p-1 self-start" role="tablist" aria-label="Filter messages">
          {(['all', 'unread'] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${filter === f ? 'bg-accent text-white shadow' : 'text-muted hover:text-ink'}`}>
              {f === 'all' ? `All (${data.messages.length})` : `Unread (${unread})`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox size={20} />}
          title={data.messages.length === 0 ? 'No messages yet' : 'Nothing matches your filter'}
          text={data.messages.length === 0 ? 'Submissions from the contact form will show up here in real time.' : 'Try a different search term or switch back to all messages.'}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((m) => (
            <li key={m.id} className={`glass rounded-3xl p-5 md:p-6 ${m.read ? '' : 'border-accent/30'}`}>
              <div className="flex flex-wrap items-start gap-3">
                <span className={`grid place-items-center h-10 w-10 shrink-0 rounded-2xl bg-gradient-to-br ${avatarGradient(m.name)} text-white text-xs font-bold`} aria-hidden>{initials(m.name)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <strong className="text-ink text-[15px]">{m.name}</strong>
                    {!m.read && <span className="rounded-full bg-accent/15 text-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">New</span>}
                    <a href={`mailto:${m.email}`} className="text-accent text-xs hover:underline break-all">{m.email}</a>
                    <time className="text-[11px] font-mono text-muted sm:ms-auto" title={fmtDateTime(m.createdAt)}>{timeAgo(m.createdAt)}</time>
                  </div>
                  {m.subject && <p className="mt-2 font-medium text-sm text-ink/90">{m.subject}</p>}
                  <p className="mt-2 text-sm text-muted leading-relaxed whitespace-pre-wrap break-words">{m.message}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-line/10">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`} className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 text-accent px-3.5 py-2 text-xs font-semibold hover:bg-accent/20">
                  <Reply size={13} aria-hidden /> Reply
                </a>
                <button onClick={() => toggleRead(m)} disabled={busyId === m.id} className={BTN_GHOST + ' !py-2 !px-3.5 text-xs'}>
                  {m.read ? <><Mail size={13} aria-hidden /> Mark unread</> : <><MailOpen size={13} aria-hidden /> Mark read</>}
                </button>
                <button onClick={() => setToDelete(m)} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-muted hover:text-rose-400 hover:bg-rose-500/10 ms-auto">
                  <Trash2 size={13} aria-hidden /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this message?"
        message={toDelete ? `The message from ${toDelete.name} will be permanently removed. This cannot be undone.` : ''}
        busy={busyId === toDelete?.id}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
