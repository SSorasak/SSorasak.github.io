import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogFilter } from '@/components/BlogFilter';
import { SectionHeading } from '@/components/SectionHeading';
import { getBlogPostSummaries } from '@/lib/content';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';

interface BlogPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    title: dict.blog.title,
    description: dict.blog.subtitle,
    path: 'blog',
    hasCounterpart: true,
    type: 'website',
  });
}

// หน้ารวมบทความสาย Data พร้อมตัวกรองตาม Tag และแสดงเวลาในการอ่าน
export default async function BlogPage({ params }: BlogPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const posts = await getBlogPostSummaries(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        title={dict.blog.title}
        subtitle={dict.blog.subtitle}
        accent="emerald"
      />

      <BlogFilter
        posts={posts}
        locale={locale}
        filterAllLabel={dict.blog.filterAll}
        readingTimeSuffix={dict.blog.readingTimeSuffix}
        noPostsLabel={dict.blog.noPosts}
      />
    </div>
  );
}
