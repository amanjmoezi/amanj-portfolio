'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Privacy-minded first-party analytics tracker.
 * - Page views via sendBeacon (never blocks navigation)
 * - Session & visitor ids live only in browser storage
 * - Active dwell time + max scroll depth flushed on leave / every 15s
 * - Skips /admin, /api and users with Do Not Track enabled
 */

const VID_KEY = 'amanj_vid';
const SID_KEY = 'amanj_sid';

function uid(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return prefix + crypto.randomUUID().replace(/-/g, '');
    }
  } catch { /* ignore */ }
  return prefix + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getVisitorId(): string {
  try {
    let v = localStorage.getItem(VID_KEY);
    if (!v) { v = uid('v'); localStorage.setItem(VID_KEY, v); }
    return v;
  } catch { return uid('v'); }
}

function getSessionId(): { id: string; first: boolean } {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    let first = false;
    if (!sid) { sid = uid('s'); sessionStorage.setItem(SID_KEY, sid); first = true; }
    return { id: sid, first };
  } catch { return { id: uid('s'), first: true }; }
}

function beacon(url: string, payload: unknown) {
  try {
    const json = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([json], { type: 'application/json' });
      if (navigator.sendBeacon(url, blob)) return;
    }
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: json, keepalive: true, credentials: 'same-origin' }).catch(() => {});
  } catch { /* analytics must never throw */ }
}

interface TrackerState {
  path: string; sessionId: string; begin: number | null; active: number; scroll: number;
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const stateRef = useRef<TrackerState>({ path: '', sessionId: '', begin: null, active: 0, scroll: 0 });
  const lastHitRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) return;
    if (typeof navigator !== 'undefined' && (navigator.doNotTrack === '1' || (window as unknown as { doNotTrack?: string }).doNotTrack === '1')) return;

    const path = pathname;
    const session = getSessionId();
    const visitorId = getVisitorId();
    let timezone = '';
    try { timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* ignore */ }

    const search = new URLSearchParams(window.location.search);
    const utmSource = search.get('utm_source') || undefined;
    const utmMedium = search.get('utm_medium') || undefined;
    const utmCampaign = search.get('utm_campaign') || undefined;
    const utmContent = search.get('utm_content') || undefined;
    const utmTerm = search.get('utm_term') || undefined;

    // Guard against React StrictMode double-effects and rapid reloads.
    const hitKey = `${session.id}|${path}`;
    const nowMs = Date.now();
    if (!(lastHitRef.current.key === hitKey && nowMs - lastHitRef.current.at < 1500)) {
      lastHitRef.current = { key: hitKey, at: nowMs };
      beacon('/api/track', {
        visitorId,
        sessionId: session.id,
        path,
        title: document.title.slice(0, 300),
        referrer: session.first ? document.referrer.slice(0, 1000) : '',
        screen: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language || '',
        timezone,
        utmSource, utmMedium, utmCampaign, utmContent, utmTerm,
      });
    }

    const state = stateRef.current;
    state.path = path;
    state.sessionId = session.id;
    state.active = 0;
    state.scroll = 0;
    state.begin = document.visibilityState === 'visible' ? performance.now() : null;

    const readScroll = () => {
      const doc = document.documentElement;
      const height = Math.max(1, doc.scrollHeight);
      const seen = Math.min(1, (window.scrollY + window.innerHeight) / height);
      state.scroll = Math.max(state.scroll, Math.round(seen * 100));
    };
    const accrue = () => {
      if (state.begin !== null) {
        state.active += performance.now() - state.begin;
        state.begin = null;
      }
    };
    const flush = () => {
      if (!state.path) return;
      beacon('/api/track/engage', {
        sessionId: state.sessionId,
        path: state.path,
        durationMs: Math.round(state.active),
        scrollDepth: state.scroll,
      });
    };

    readScroll();
    const onScroll = () => readScroll();
    const onVisibility = () => {
      if (document.hidden) { accrue(); flush(); }
      else state.begin = performance.now();
    };
    const onPageHide = () => { accrue(); flush(); };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      accrue();
      state.begin = performance.now();
      flush();
    }, 15_000);

    return () => {
      accrue();
      flush();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.clearInterval(interval);
      state.path = '';
    };
  }, [pathname]);

  return null;
}
