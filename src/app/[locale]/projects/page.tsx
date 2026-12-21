import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectsFilter } from '@/components/ProjectsFilter';
import { SectionHeading } from '@/components/SectionHeading';
import { getProjectSummaries } from '@/lib/content';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';

interface ProjectsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: ProjectsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    title: dict.projects.title,
    description: dict.projects.subtitle,
    path: 'projects',
    hasCounterpart: true,
    type: 'website',
  });
}

// หน้ารวมผลงานทั้งหมดพร้อมตัวกรองตามสายงาน (All, DA/BI, DE, DS/ML, Research)
export default async function ProjectsPage({ params }: ProjectsPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const projects = await getProjectSummaries(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        title={dict.projects.title}
        subtitle={dict.projects.subtitle}
      />

      <ProjectsFilter
        projects={projects}
        locale={locale}
        filterAllLabel={dict.projects.filterAll}
        readCaseStudyLabel={dict.projects.readCaseStudy}
        noProjectsLabel={dict.projects.noProjects}
      />
    </div>
  );
}
