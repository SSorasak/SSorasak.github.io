import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Github,
  Mail,
} from 'lucide-react';
import { DashboardEmbed } from '@/components/DashboardEmbed';
import { JsonLd } from '@/components/JsonLd';
import {
  getAllProjectSlugs,
  getProjectBySlug,
  getProjectSummaries,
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

  // ค้นหาโปรเจกต์ก่อนหน้าและถัดไปสำหรับการนำทางท้ายหน้า Case Study
  const allProjects = await getProjectSummaries(locale);
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < allProjects.length - 1
      ? allProjects[currentIndex + 1]
      : null;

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
              {locale === 'th' && project.category === 'Research' ? 'งานวิจัย' : project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <span className="h-2 w-2 rounded-full bg-crimsonAccent" aria-hidden="true" />
                {locale === 'th' ? 'ผลงานเด่น' : 'Featured'}
              </span>
            )}
            {project.period && (
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {project.period}
              </span>
            )}
            {project.role && (
              <span className="text-xs text-ink-muted">· {project.role}</span>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted tabular-nums">
              <span aria-hidden="true">·</span>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {project.readingTimeMinutes} {dict.projects.readingTimeSuffix}
              </span>
            </span>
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

        {/* End-of-Case-Study CTA สำหรับ Recruiter และลูกค้าฟรีแลนซ์ */}
        <section className="mt-14 rounded-2xl border border-border-subtle bg-surface-card p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-1.5">
              <h2 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                {dict.projects.ctaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {dict.projects.ctaSubtitle}
              </p>
            </div>
            <Link
              href={`/${locale}/contact/`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{dict.projects.ctaButton}</span>
            </Link>
          </div>
        </section>

        {/* การนำทางไปยัง Case Study ก่อนหน้า / ถัดไป */}
        {(prevProject || nextProject) && (
          <nav
            aria-label={locale === 'th' ? 'การนำทางระหว่างผลงาน' : 'Project pagination'}
            className="mt-8 grid gap-4 border-t border-border-subtle pt-8 sm:grid-cols-2"
          >
            {prevProject ? (
              <Link
                href={`/${locale}/projects/${prevProject.slug}/`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.projects.previousProject}</span>
                </span>
                <span className="mt-2 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                  {prevProject.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextProject && (
              <Link
                href={`/${locale}/projects/${nextProject.slug}/`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-5 text-right transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center justify-end gap-1.5 font-mono text-xs text-ink-muted">
                  <span>{dict.projects.nextProject}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                  {nextProject.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </>
  );
}
