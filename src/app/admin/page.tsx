import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { getProjects, getMessages, getSkills, getExperience, getTestimonials, getPosts, getSettings } from '@/lib/db';
import { isAuthed, ADMIN_COOKIE } from '@/lib/auth';
import AdminClient from './admin-client';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminPage() {
  const authed = isAuthed(cookies().get(ADMIN_COOKIE)?.value);
  return (
    <AdminClient
      authed={authed}
      projects={authed ? getProjects() : []}
      messages={authed ? getMessages() : []}
      skills={authed ? getSkills() : []}
      experience={authed ? getExperience() : []}
      testimonials={authed ? getTestimonials() : []}
      posts={authed ? getPosts() : []}
      settings={authed ? getSettings() : {}}
    />
  );
}
