import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSettings, setSettings } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const allowed = ['name', 'nameFa', 'role', 'roleFa', 'email', 'location', 'available', 'bio', 'bioFa'] as const;
const input = z.object(Object.fromEntries(allowed.map((k) => [k, z.string().max(1000)]))).partial().strict();

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(getSettings());
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 422 });
  setSettings(parsed.data as Record<string, string>);
  return NextResponse.json({ ok: true });
}
