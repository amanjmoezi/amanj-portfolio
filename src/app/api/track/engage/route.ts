import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { updateVisitEngagement } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const schema = z.object({
  sessionId: z.string().min(6).max(64),
  path: z.string().min(1).max(500),
  durationMs: z.number().min(0).max(6 * 3_600_000),
  scrollDepth: z.number().min(0).max(100),
});

/** Records active dwell time and max scroll depth for the latest page view of a session. */
export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (parsed.success) {
      const { sessionId, path, durationMs, scrollDepth } = parsed.data;
      const cleanPath = path.split('?')[0].split('#')[0].slice(0, 300);
      if (!cleanPath.startsWith('/admin') && !cleanPath.startsWith('/api/')) {
        updateVisitEngagement(sessionId, cleanPath, durationMs, scrollDepth);
      }
    }
  } catch { /* never fail */ }
  return new NextResponse(null, { status: 204 });
}
