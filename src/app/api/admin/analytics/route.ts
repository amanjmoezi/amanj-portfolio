import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { buildAnalytics } from '@/lib/analytics';
import { clearAnalytics } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function DELETE() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  clearAnalytics();
  return NextResponse.json({ ok: true });
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const raw = Number(new URL(req.url).searchParams.get('days') || 30);
  const allowed = [7, 14, 30, 90, 180, 365];
  const days = allowed.includes(raw) ? raw : Math.min(365, Math.max(1, Math.floor(raw) || 30));
  return NextResponse.json(buildAnalytics(days));
}
