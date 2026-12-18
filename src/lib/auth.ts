import crypto from 'node:crypto';

/** Admin auth: cookie holds sha256(password) — password itself lives only in env. */
export function adminToken(): string {
  const pw = process.env.ADMIN_PASSWORD || 'admin123';
  return crypto.createHash('sha256').update(pw).digest('hex');
}
export const ADMIN_COOKIE = 'amanj_admin';
export function isAuthed(token: string | undefined): boolean {
  if (!token) return false;
  const expected = adminToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

/** Server-side guard for admin API routes. */
export async function requireAdmin(): Promise<boolean> {
  const { cookies } = await import('next/headers');
  return isAuthed(cookies().get(ADMIN_COOKIE)?.value);
}
