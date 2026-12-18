'use client';
import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Twitter, Send, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { Magnetic, Reveal } from './ui';

type Status = 'idle' | 'sending' | 'ok' | 'err';

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-2">{label}</label>
      {children}
    </div>
  );
}
const inputCls = 'w-full rounded-2xl bg-surface/80 border border-line/12 px-4 py-3.5 text-ink placeholder:text-muted/70 focus:border-accent/60 focus:ring-2 focus:ring-accent/25 outline-none transition';

export default function Footer() {
  const { t, isFa } = useLang();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending'); setError('');
    const fd = new FormData(form);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message') }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setStatus('ok'); form.reset();
    } catch (err) {
      setStatus('err'); setError(err instanceof Error ? err.message : 'Error');
    }
  };

  const socials = [
    { icon: Github, label: 'GitHub', href: 'https://github.com' },
    { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
    { icon: Twitter, label: 'Twitter / X', href: 'https://x.com' },
    { icon: Mail, label: 'Email', href: 'mailto:hello@amanjmoezi.dev' },
  ];

  return (
    <footer id="contact" className="relative overflow-hidden pt-28 md:pt-36" aria-labelledby="contact-title">
      <div aria-hidden className="blob w-[560px] h-[560px] bg-accent/18 -bottom-64 start-1/2 -translate-x-1/2 rtl:translate-x-1/2" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-10">
        <Reveal>
          <p className="text-center font-mono text-xs tracking-mega uppercase text-accent mb-5">{t('contactSub')}</p>
          <h2 id="contact-title" className="text-center font-display font-bold leading-[0.95] text-[clamp(2.8rem,9vw,7.5rem)]">
            {isFa ? <>بیایید <span className="text-grad">گفت‌وگو</span> کنیم</> : <>Let’s <span className="text-grad">talk</span></>}
          </h2>
        </Reveal>

        <Reveal delay={0.12}>
          <form onSubmit={onSubmit} className="glass mx-auto mt-14 max-w-2xl rounded-[2rem] p-6 md:p-10" aria-label={t('contactTitle')} noValidate={false}>
            <div className="grid sm:grid-cols-2 gap-5">
              <Field id="c-name" label={t('name')}>
                <input id="c-name" name="name" required minLength={2} autoComplete="name" placeholder="Jane Smith" className={inputCls} />
              </Field>
              <Field id="c-email" label={t('email')}>
                <input id="c-email" name="email" type="email" required autoComplete="email" placeholder="jane@company.com" className={inputCls} dir="ltr" />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="c-subject" label={t('subject')}>
                <input id="c-subject" name="subject" placeholder={isFa ? 'پروژه جدید' : 'New project'} className={inputCls} />
              </Field>
            </div>
            <div className="mt-5">
              <Field id="c-message" label={t('message')}>
                <textarea id="c-message" name="message" required minLength={10} rows={5} className={`${inputCls} resize-y`} placeholder={t('message')} />
              </Field>
            </div>

            {status === 'ok' && (
              <p role="status" className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-500">
                <CheckCircle2 size={18} aria-hidden /> {t('sent')}
              </p>
            )}
            {status === 'err' && (
              <p role="alert" className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm text-rose-400">
                <AlertCircle size={18} aria-hidden /> {error}
              </p>
            )}

            <Magnetic className="w-full mt-7">
              <button type="submit" disabled={status === 'sending'}
                className="group w-full inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 font-semibold text-white bg-gradient-to-r from-accent-soft to-violet2 shadow-glow hover:brightness-110 disabled:opacity-60 transition">
                {status === 'sending' ? t('sending') : t('send')}
                <Send size={17} aria-hidden className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
              </button>
            </Magnetic>
          </form>
        </Reveal>

        <div className="mt-20 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-line/10 py-8 pb-10">
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} <span className="text-ink font-semibold">{isFa ? 'آمانج معزی' : 'Amanj Moezzi'}</span> — {t('allRights')}
          </p>
          <ul className="flex items-center gap-2.5" aria-label="Social links">
            {socials.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <Magnetic>
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={label}
                    className="glass grid place-items-center h-11 w-11 rounded-full hover:text-accent hover:border-accent/50 transition-colors">
                    <Icon size={17} aria-hidden />
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
          <Magnetic>
            <a href="#top" aria-label="Back to top" className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium hover:border-accent/50 transition">
              <ArrowUp size={15} aria-hidden /> {isFa ? 'بازگشت به بالا' : 'Back to top'}
            </a>
          </Magnetic>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none select-none text-center font-display font-bold leading-none text-[18vw] outline-text -mb-[6vw] whitespace-nowrap" data-scroll-x="260">
        {isFa ? 'آمانج معزی' : 'AMANJ MOEZZI'}
      </div>
    </footer>
  );
}
