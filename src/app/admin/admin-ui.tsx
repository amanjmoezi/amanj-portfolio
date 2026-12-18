'use client';
import { useEffect, ReactNode } from 'react';
import { X, AlertTriangle, Inbox } from 'lucide-react';
import { BTN_PRIMARY, BTN_GHOST } from './admin-types';

/* ---------- Field ---------- */
export function Field({
  label, htmlFor, hint, children, className,
}: { label: string; htmlFor?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-[11px] font-mono uppercase tracking-[0.16em] text-muted mb-1.5">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted/80">{hint}</p>}
    </div>
  );
}

/* ---------- Slide-over modal ---------- */
export function Drawer({
  open, onClose, title, subtitle, children, wide,
}: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[150] flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" onClick={onClose} className="admin-fade absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className={`admin-drawer relative h-full w-full ${wide ? 'max-w-2xl' : 'max-w-xl'} bg-canvas border-s border-line/12 shadow-2xl flex flex-col`}>
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line/10">
          <div>
            <h2 className="font-display font-bold text-lg text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Close panel" className="grid place-items-center h-9 w-9 rounded-xl border border-line/10 bg-surface/60 text-muted hover:text-ink hover:border-accent/40">
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Confirm dialog ---------- */
export function ConfirmDialog({
  open, title, message, busy, onCancel, onConfirm,
}: { open: boolean; title: string; message: string; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[160] grid place-items-center px-5" role="alertdialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cancel" onClick={onCancel} className="absolute inset-0 bg-black/65 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm rounded-3xl border border-line/12 bg-surface p-6 shadow-2xl">
        <span className="grid place-items-center h-11 w-11 rounded-2xl bg-rose-500/15 text-rose-400 mb-4" aria-hidden><AlertTriangle size={20} /></span>
        <h3 className="font-display font-bold text-lg text-ink">{title}</h3>
        <p className="text-sm text-muted mt-1.5 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button onClick={onCancel} className={BTN_GHOST} disabled={busy}>Cancel</button>
          <button onClick={onConfirm} disabled={busy}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 disabled:opacity-50">
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-3xl border border-dashed border-line/15 bg-surface/40 px-6 py-14">
      <span className="grid place-items-center h-12 w-12 rounded-2xl bg-accent/10 text-accent mb-4" aria-hidden>{icon ?? <Inbox size={20} />}</span>
      <h3 className="font-display font-semibold text-base text-ink">{title}</h3>
      <p className="text-sm text-muted max-w-sm mt-1.5 leading-relaxed">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Section header (inside content area) ---------- */
export function SectionHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-[1.75rem] tracking-tight text-ink">{title}</h1>
        {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/* ---------- Save button inside drawers ---------- */
export function SaveButton({ busy, label = 'Save changes' }: { busy: boolean; label?: string }) {
  return (
    <button type="submit" disabled={busy} className={BTN_PRIMARY}>
      {busy ? 'Saving…' : label}
    </button>
  );
}
