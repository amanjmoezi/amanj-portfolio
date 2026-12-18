import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createPost, updatePost, deletePost, getPosts } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const input = z.object({
  id: z.number().int().positive().optional(),
  slug: z.string().min(1).max(140).regex(slugRe, 'Slug must be lowercase letters, numbers and hyphens'),
  title: z.string().min(1).max(220),
  titleFa: z.string().max(220).default(''),
  excerpt: z.string().min(1).max(500),
  excerptFa: z.string().max(500).default(''),
  content: z.string().min(1).max(50000),
  contentFa: z.string().max(50000).default(''),
  tags: z.string().max(200).default(''),
  publishedAt: z.string().min(1).max(20),
  readingMins: z.number().int().min(1).max(120).default(5),
});

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(getPosts());
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 422 });
  const { id: _id, ...data } = parsed.data;
  try {
    return NextResponse.json({ ok: true, id: createPost(data) }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error && /UNIQUE/.test(e.message) ? 'A post with this slug already exists.' : 'Could not create post';
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = input.partial().extend({ id: z.number().int().positive() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 422 });
  const { id, ...data } = parsed.data;
  try {
    updatePost(id, data);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error && /UNIQUE/.test(e.message) ? 'A post with this slug already exists.' : 'Could not update post';
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  deletePost(id);
  return NextResponse.json({ ok: true });
}
