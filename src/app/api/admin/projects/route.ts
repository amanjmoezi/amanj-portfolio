import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createProject, updateProject, deleteProject, getProjects } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const input = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().min(1).max(120),
  titleFa: z.string().max(120).default(''),
  description: z.string().min(1).max(1200),
  descriptionFa: z.string().max(1200).default(''),
  tags: z.string().max(200).default(''),
  gradient: z.string().max(30).default('indigo'),
  link: z.string().max(300).default('#'),
  year: z.number().int().min(1990).max(2100).default(2024),
  featured: z.boolean().optional(),
});

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(getProjects());
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', issues: parsed.error.flatten() }, { status: 422 });
  const { id: _id, featured, ...data } = parsed.data;
  const id = createProject({ ...data, featured: featured ? 1 : 0 });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.partial().extend({ id: z.number().int().positive() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed', issues: parsed.error.flatten() }, { status: 422 });
  const { id, featured, ...data } = parsed.data;
  updateProject(id, { ...data, ...(featured !== undefined ? { featured: featured ? 1 : 0 } : {}) });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  deleteProject(id);
  return NextResponse.json({ ok: true });
}
