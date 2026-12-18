import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createExperience, updateExperience, deleteExperience, getExperience } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const input = z.object({
  id: z.number().int().positive().optional(),
  role: z.string().min(1).max(120),
  roleFa: z.string().max(120).default(''),
  company: z.string().min(1).max(120),
  period: z.string().min(1).max(80),
  periodFa: z.string().max(80).default(''),
  description: z.string().max(1200).default(''),
  descriptionFa: z.string().max(1200).default(''),
  sort: z.number().int().default(0),
});

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(getExperience());
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 422 });
  const { id: _id, ...data } = parsed.data;
  return NextResponse.json({ ok: true, id: createExperience(data) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.partial().extend({ id: z.number().int().positive() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 422 });
  const { id, ...data } = parsed.data;
  updateExperience(id, data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  deleteExperience(id);
  return NextResponse.json({ ok: true });
}
