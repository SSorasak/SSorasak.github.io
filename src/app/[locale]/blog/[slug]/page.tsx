import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, Mail } from 'lucide-react';
import { BlogToc } from '@/components/BlogToc';
import { JsonLd } from '@/components/JsonLd';
import { displayBlogTag } from '@/lib/a11y-labels';
import {
  getAllBlogSlugs,
  getBlogPostBySlug,
  getBlogPostSummaries,
  getProfile,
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
  const profile = getProfile(locale);
  const blogJsonLd = buildBlogPostJsonLd(post, locale);

  // ค้นหาบทความก่อนหน้าและถัดไปสำหรับการนำทางท้ายบทความ
  const allPosts = await getBlogPostSummaries(locale);
  const currentIndex = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex >= 0 && currentIndex < allPosts.length - 1
      ? allPosts[currentIndex + 1]
      : null;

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
                      #{displayBlogTag(tag, locale)}
                    </span>
                  ))}
                </div>
              )}
            </header>

            {/* สารบัญบทความแบบพับเก็บได้สำหรับหน้าจอมือถือ/แท็บเล็ต */}
            <div className="mt-8">
              <BlogToc
                headings={post.headings}
                title={dict.blog.tocTitle}
                variant="mobile"
              />
            </div>

            <div
              className="prose prose-slate mt-6 max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:text-primary prose-img:w-full prose-img:rounded-2xl prose-img:border prose-img:border-border-subtle prose-code:font-mono prose-pre:border prose-pre:border-border-subtle prose-table:text-sm"
              dangerouslySetInnerHTML={{ __html: post.htmlContent }}
            />

            {/* กล่องข้อมูลผู้เขียน + CTA ท้ายบทความ */}
            <section className="mt-14 space-y-6 border-t border-border-subtle pt-8">
              <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-card p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <img
                    src={profile.avatar || '/images/profile.jpg'}
                    alt={profile.name}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 shrink-0 rounded-xl border border-border-subtle object-cover object-top"
                  />
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                      {dict.blog.aboutAuthor}
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-ink">
                      {profile.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      {profile.role}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/${locale}/about/`}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {dict.home.viewResume}
                </Link>
              </div>

              <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-card p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink">
                    {dict.blog.ctaTitle}
                  </h2>
                  <p className="text-sm text-ink-muted">
                    {dict.blog.ctaSubtitle}
                  </p>
                </div>
                <Link
                  href={`/${locale}/contact/`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.blog.ctaButton}</span>
                </Link>
              </div>
            </section>

            {/* การนำทางไปยังบทความก่อนหน้า / ถัดไป */}
            {(prevPost || nextPost) && (
              <nav
                aria-label={locale === 'th' ? 'การนำทางระหว่างบทความ' : 'Article pagination'}
                className="mt-8 grid gap-4 border-t border-border-subtle pt-8 sm:grid-cols-2"
              >
                {prevPost ? (
                  <Link
                    href={`/${locale}/blog/${prevPost.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{dict.blog.previousArticle}</span>
                    </span>
                    <span className="mt-2 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                      {prevPost.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextPost && (
                  <Link
                    href={`/${locale}/blog/${nextPost.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-5 text-right transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="inline-flex items-center justify-end gap-1.5 font-mono text-xs text-ink-muted">
                      <span>{dict.blog.nextArticle}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-2 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                      {nextPost.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </article>

          {/* สารบัญบทความ (Table of Contents) แบบ Sticky + ScrollSpy บน Desktop */}
          <BlogToc
            headings={post.headings}
            title={dict.blog.tocTitle}
            variant="desktop"
          />
        </div>
      </div>
    </>
  );
}
