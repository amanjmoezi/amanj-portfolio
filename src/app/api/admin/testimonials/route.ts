import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createTestimonial, updateTestimonial, deleteTestimonial, getTestimonials } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const input = z.object({
  id: z.number().int().positive().optional(),
  quote: z.string().min(1).max(600),
  quoteFa: z.string().max(600).default(''),
  author: z.string().min(1).max(100),
  authorFa: z.string().max(100).default(''),
  role: z.string().min(1).max(140),
  roleFa: z.string().max(140).default(''),
});

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(getTestimonials());
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 422 });
  const { id: _id, ...data } = parsed.data;
  return NextResponse.json({ ok: true, id: createTestimonial(data) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.partial().extend({ id: z.number().int().positive() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 422 });
  const { id, ...data } = parsed.data;
  updateTestimonial(id, data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  deleteTestimonial(id);
  return NextResponse.json({ ok: true });
}
