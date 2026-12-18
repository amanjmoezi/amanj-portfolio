'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Clock } from 'lucide-react';
import type { BlogPost } from '@/lib/db';
import { useLang, pick } from '@/lib/i18n';
import { SectionHead, Reveal } from './ui';

export default function BlogPreview({ posts }: { posts: BlogPost[] }) {
  const { t, isFa } = useLang();
  if (!posts.length) return null;
  return (
    <section id="blog" aria-labelledby="blog-title" className="relative py-28 md:py-36 overflow-hidden">
      <div aria-hidden className="blob w-[440px] h-[440px] bg-cyan2/12 bottom-0 -end-40" data-px="0.7" />
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div id="blog-title"><SectionHead label={t('blogLabel')} title={t('blogTitle')} /></div>
        <div className="grid md:grid-cols-3 gap-5 md:gap-7">
          {posts.map((p, i) => {
            const title = pick(isFa, p, 'titleFa', 'title') || p.title;
            const excerpt = pick(isFa, p, 'excerptFa', 'excerpt') || p.excerpt;
            return (
              <Reveal key={p.id} delay={i * 0.1}>
                <motion.article whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className="glass group h-full rounded-[1.6rem] p-7 flex flex-col">
                  <div className="flex items-center gap-3 text-xs font-mono text-muted mb-4">
                    <time dateTime={p.publishedAt}>{new Date(p.publishedAt).toLocaleDateString(isFa ? 'fa-IR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</time>
                    <span aria-hidden>·</span>
                    <span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden /> {p.readingMins} {t('minRead')}</span>
                  </div>
                  <h3 className="font-display font-bold text-xl leading-snug">
                    <Link href={`/blog/${p.slug}`} className="hover:text-accent transition-colors">{title}</Link>
                  </h3>
                  <p className="mt-3 text-sm text-muted leading-relaxed line-clamp-3 flex-1">{excerpt}</p>
                  <ul className="flex flex-wrap gap-1.5 mt-5" aria-label="Tags">
                    {p.tags.split(',').filter(Boolean).map((tag) => (
                      <li key={tag} className="font-mono text-[10px] uppercase tracking-wider rounded-full border border-line/15 px-2.5 py-1 text-muted">{tag.trim()}</li>
                    ))}
                  </ul>
                  <Link href={`/blog/${p.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent group/l">
                    {t('readMore')}
                    <ArrowRight size={16} aria-hidden className="transition-transform group-hover/l:translate-x-1 rtl:-scale-x-100 rtl:group-hover/l:-translate-x-1" />
                  </Link>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
