import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import { getPost, getPosts } from '@/lib/db';
import { renderMarkdown } from '@/lib/markdown';
import Providers from '@/components/providers';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = getPost(params.slug);
  if (!post) return { title: 'Post not found' };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: 'article', publishedTime: post.publishedAt, tags: post.tags.split(',') },
  };
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const html = renderMarkdown(post.content);
  const htmlFa = renderMarkdown(post.contentFa || post.content);

  return (
    <Providers>
      <main className="mx-auto max-w-3xl px-5 md:px-8 py-16 md:py-24">
        <Link href="/#blog" className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors mb-10">
          <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" /> <span className="lang-en">All articles</span><span className="hidden">مقالات</span>
        </Link>
        <header className="mb-10">
          <div className="flex flex-wrap gap-3 font-mono text-xs text-muted mb-5">
            <span className="inline-flex items-center gap-1.5"><Calendar size={13} aria-hidden /> <time dateTime={post.publishedAt}>{post.publishedAt}</time></span>
            <span className="inline-flex items-center gap-1.5"><Clock size={13} aria-hidden /> {post.readingMins} min read</span>
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl leading-tight">{post.title}</h1>
          <p className="mt-4 text-lg text-muted leading-relaxed">{post.excerpt}</p>
          <ul className="flex flex-wrap gap-1.5 mt-6" aria-label="Tags">
            {post.tags.split(',').filter(Boolean).map((t) => (
              <li key={t} className="font-mono text-[10px] uppercase tracking-wider rounded-full border border-line/15 px-2.5 py-1 text-muted">{t.trim()}</li>
            ))}
          </ul>
        </header>

        <article className="prose-blog" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />

        {post.contentFa && post.contentFa !== post.content && (
          <>
            <hr className="my-14 border-line/15" />
            <article className="prose-blog font-fa" lang="fa" dir="rtl" dangerouslySetInnerHTML={{ __html: htmlFa }} />
          </>
        )}

        <footer className="mt-16 glass rounded-3xl p-6 flex items-center gap-4">
          <span aria-hidden className="grid place-items-center h-12 w-12 rounded-full bg-gradient-to-br from-accent to-cyan2 text-white font-display font-bold shrink-0">A</span>
          <p className="text-sm text-muted leading-relaxed">
            Written by <strong className="text-ink">Amanj Moezzi</strong> — backend engineer working with Node.js, Express and MongoDB.
          </p>
        </footer>
      </main>
    </Providers>
  );
}
