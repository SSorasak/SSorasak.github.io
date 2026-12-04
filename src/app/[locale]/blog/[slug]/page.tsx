import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, List } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import {
  getAllBlogSlugs,
  getBlogPostBySlug,
  hasTranslation,
} from '@/lib/content';
import {
  getAlternateLocale,
  getDictionary,
  isValidLocale,
  LOCALES,
} from '@/lib/i18n';
import { buildBlogPostJsonLd, buildPageMetadata } from '@/lib/seo';

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    const slugs = getAllBlogSlugs(locale);
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const post = await getBlogPostBySlug(locale, slug);
  if (!post) return {};

  const counterpartExists = hasTranslation(
    'blog',
    slug,
    getAlternateLocale(locale)
  );

  return buildPageMetadata({
    locale,
    title: post.title,
    description: post.summary,
    path: `blog/${slug}`,
    hasCounterpart: counterpartExists,
    image: post.coverImage,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
    keywords: post.tags,
  });
}

// หน้าอ่านบทความ รองรับ Markdown/GFM Tables, Code Highlighting และ Table of Contents ด้านข้าง
export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const post = await getBlogPostBySlug(locale, slug);
  if (!post) {
    notFound();
  }

  const dict = getDictionary(locale);
  const blogJsonLd = buildBlogPostJsonLd(post, locale);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(locale === 'th' ? 'th-TH' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}/blog/`}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.blog.backToBlog}</span>
        </Link>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* เนื้อหาบทความหลัก */}
          <article className="min-w-0 lg:col-span-8">
            <header className="space-y-4 border-b border-border-subtle pb-8">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <time dateTime={post.publishedAt}>
                    {dict.blog.publishedOn}: {formatDate(post.publishedAt)}
                  </time>
                </span>
                {post.updatedAt && post.updatedAt !== post.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {dict.blog.updatedOn}: {formatDate(post.updatedAt)}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {post.readingTimeMinutes} {dict.blog.readingTimeSuffix}
                  </span>
                </span>
              </div>

              <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {post.title}
              </h1>

              <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
                {post.summary}
              </p>

              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border-subtle bg-surface-card px-2.5 py-0.5 font-mono text-xs text-ink-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </header>

            <div
              className="prose prose-slate mt-8 max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:text-primary prose-img:w-full prose-img:rounded-2xl prose-img:border prose-img:border-border-subtle prose-code:font-mono prose-pre:border prose-pre:border-border-subtle prose-table:text-sm"
              dangerouslySetInnerHTML={{ __html: post.htmlContent }}
            />
          </article>

          {/* สารบัญบทความ (Table of Contents) แบบ Sticky บน Desktop */}
          {post.headings.length > 0 && (
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface-card p-5">
                <h2 className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  <List className="h-3.5 w-3.5 text-crimsonAccent" aria-hidden="true" />
                  <span>{dict.blog.tocTitle}</span>
                </h2>
                <nav aria-label={dict.blog.tocTitle}>
                  <ul className="space-y-2 text-sm">
                    {post.headings.map((heading) => (
                      <li
                        key={heading.id}
                        className={heading.level === 3 ? 'pl-3.5' : ''}
                      >
                        <a
                          href={`#${heading.id}`}
                          className="block leading-snug text-ink-muted transition-colors hover:text-primary"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
