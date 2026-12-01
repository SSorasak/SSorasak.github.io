import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { DashboardEmbed } from '@/components/DashboardEmbed';
import { JsonLd } from '@/components/JsonLd';
import {
  getAllProjectSlugs,
  getProjectBySlug,
  hasTranslation,
} from '@/lib/content';
import {
  getAlternateLocale,
  getDictionary,
  isValidLocale,
  LOCALES,
} from '@/lib/i18n';
import { buildPageMetadata, buildProjectJsonLd } from '@/lib/seo';

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALES) {
    const slugs = getAllProjectSlugs(locale);
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

interface ProjectDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const project = await getProjectBySlug(locale, slug);
  if (!project) return {};

  const counterpartExists = hasTranslation(
    'projects',
    slug,
    getAlternateLocale(locale)
  );

  return buildPageMetadata({
    locale,
    title: project.title,
    description: project.summary,
    path: `projects/${slug}`,
    hasCounterpart: counterpartExists,
    image: project.coverImage,
    type: 'article',
    publishedTime: project.date,
    keywords: project.tags,
  });
}

// หน้ารายละเอียด Case Study ผลงาน รองรับ Metrics, GitHub/Demo, Embedded Dashboard (Power BI/Looker/Tableau) และเนื้อหา Markdown
export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const project = await getProjectBySlug(locale, slug);
  if (!project) {
    notFound();
  }

  const dict = getDictionary(locale);
  const projectJsonLd = buildProjectJsonLd(project, locale);

  return (
    <>
      <JsonLd data={projectJsonLd} />

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ปุ่มย้อนกลับ */}
        <Link
          href={`/${locale}/projects/`}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.projects.backToProjects}</span>
        </Link>

        {/* ส่วนหัว Case Study */}
        <header className="space-y-5 border-b border-border-subtle pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-md border border-emeraldAccent/25 bg-emeraldAccent/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emeraldAccent">
              {project.category}
            </span>
            {project.featured && (
              <span
                className="inline-block h-2 w-2 rounded-full bg-crimsonAccent"
                title="Featured"
                aria-hidden="true"
              />
            )}
            {project.period && (
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {project.period}
              </span>
            )}
            {project.role && (
              <span className="text-xs text-ink-muted">· {project.role}</span>
            )}
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            {project.title}
          </h1>

          <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
            {project.summary}
          </p>

          {/* แท็ก Tech Stack */}
          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border-subtle bg-surface-card px-2.5 py-1 font-mono text-xs text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* ปุ่มลิงก์ภายนอก (GitHub / Live Demo) */}
          {(project.githubUrl || project.demoUrl) && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.projects.viewGithub}</span>
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  <span>{dict.projects.liveDemo}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </header>

        {/* ตัวเลขผลลัพธ์สำคัญ (Metrics) */}
        {project.metrics && project.metrics.length > 0 && (
          <section aria-label={dict.projects.metricsTitle} className="my-8">
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-muted">
              {dict.projects.metricsTitle}
            </h2>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-border-subtle bg-surface-card p-4"
                >
                  <dt className="text-xs text-ink-muted">{metric.label}</dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-emeraldAccent tabular-nums">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Embedded Interactive Dashboard (แสดงเมื่อตั้งค่า embedUrl ไว้) */}
        {project.embedUrl && (
          <DashboardEmbed
            url={project.embedUrl}
            title={project.title}
            provider={project.embedProvider}
            sectionLabel={dict.projects.interactiveDashboard}
            fullscreenLabel={dict.projects.openFullscreen}
          />
        )}

        {/* เนื้อหา Case Study ที่แปลงจาก Markdown/MDX เป็น Static HTML */}
        <div
          className="prose prose-slate mt-8 max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:text-primary prose-code:font-mono prose-pre:border prose-pre:border-border-subtle prose-table:text-sm"
          dangerouslySetInnerHTML={{ __html: project.htmlContent }}
        />
      </article>
    </>
  );
}
