'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
import type { BlogPostSummary } from '@/lib/content';
import type { Locale } from '@/lib/i18n';
import { displayBlogTag, filterCountLabel } from '@/lib/a11y-labels';

interface BlogFilterProps {
  posts: BlogPostSummary[];
  locale: Locale;
  filterAllLabel: string;
  readingTimeSuffix: string;
  noPostsLabel: string;
}

// คอมโพเนนต์แสดงรายการบทความพร้อมตัวกรองตาม Tag และแสดงเวลาในการอ่าน
export function BlogFilter({
  posts,
  locale,
  filterAllLabel,
  readingTimeSuffix,
  noPostsLabel,
}: BlogFilterProps) {
  const [activeTag, setActiveTag] = useState<string>('ALL');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) {
        set.add(tag);
      }
    }
    return Array.from(set);
  }, [posts]);

  const filtered =
    activeTag === 'ALL'
      ? posts
      : posts.filter((post) => post.tags.includes(activeTag));

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(locale === 'th' ? 'th-TH' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div>
      {/* แถบกรองตาม Tag */}
      {allTags.length > 0 && (
        <div
          role="group"
          aria-label={locale === 'th' ? 'กรองบทความตามหัวข้อ' : 'Filter blog posts by tag'}
          className="mb-8 flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={activeTag === 'ALL'}
            onClick={() => setActiveTag('ALL')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeTag === 'ALL'
                ? 'border-primary bg-primary text-white'
                : 'border-border-subtle bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink'
            }`}
          >
            {filterAllLabel}
          </button>

          {allTags.map((tag) => {
            const isActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTag(tag)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink'
                }`}
              >
                #{displayBlogTag(tag, locale)}
              </button>
            );
          })}
        </div>
      )}

      <p role="status" aria-live="polite" aria-atomic="true" className="mb-4 text-sm text-ink-muted">
        {filterCountLabel(locale, 'blog', filtered.length, posts.length)}
      </p>

      {/* รายการบทความ */}
      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface-card transition-all hover:border-primary/40 hover:shadow-sm"
            >
              {/* ภาพปกบทความ (แสดงเมื่อมี coverImage) */}
              {post.coverImage && (
                <Link
                  href={`/${locale}/blog/${post.slug}/`}
                  className="block aspect-video w-full overflow-hidden border-b border-border-subtle bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </Link>
              )}

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <time dateTime={post.publishedAt}>
                        {formatDate(post.publishedAt)}
                      </time>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {post.readingTimeMinutes} {readingTimeSuffix}
                      </span>
                    </span>
                  </div>

                  <h2 className="text-xl font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">
                    <Link
                      href={`/${locale}/blog/${post.slug}/`}
                      className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {post.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                      >
                        {displayBlogTag(tag, locale)}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/${locale}/blog/${post.slug}/`}
                    aria-label={post.title}
                    className="inline-flex shrink-0 items-center rounded text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface-card p-10 text-center text-sm text-ink-muted">
          {noPostsLabel}
        </div>
      )}
    </div>
  );
}
