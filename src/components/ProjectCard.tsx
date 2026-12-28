import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectSummary } from '@/lib/content';
import type { Locale } from '@/lib/i18n';

interface ProjectCardProps {
  project: ProjectSummary;
  locale: Locale;
  readCaseStudyLabel: string;
  headingLevel?: 'h2' | 'h3';
}

// การ์ดแสดงผลงานและ Case Study พร้อมภาพปก (ถ้ามี) หมวดหมู่ ตัวเลขผลลัพธ์ (tabular-nums) และ Tech Tags
export function ProjectCard({
  project,
  locale,
  readCaseStudyLabel,
  headingLevel: Heading = 'h3',
}: ProjectCardProps) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface-card transition-all hover:border-primary/40 hover:shadow-sm">
      {/* ภาพปกผลงาน (แสดงเมื่อมี coverImage) */}
      {project.coverImage && (
        <Link
          href={`/${locale}/projects/${project.slug}/`}
          className="block aspect-video w-full overflow-hidden border-b border-border-subtle bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          {/* แถบหมวดหมู่ + จุดสีแดงสำหรับผลงานเด่น + ช่วงเวลา */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-emeraldAccent/25 bg-emeraldAccent/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emeraldAccent">
                {locale === 'th' && project.category === 'Research' ? 'งานวิจัย' : project.category}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <span className="h-2 w-2 rounded-full bg-crimsonAccent" aria-hidden="true" />
                  {locale === 'th' ? 'ผลงานเด่น' : 'Featured'}
                </span>
              )}
            </div>
            {project.period && (
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                {project.period}
              </span>
            )}
          </div>

          {/* ชื่อผลงานและสรุป */}
          <Heading className="text-lg font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">
            <Link
              href={`/${locale}/projects/${project.slug}/`}
              className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {project.title}
            </Link>
          </Heading>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {project.summary}
          </p>

          {/* ตัวเลขผลลัพธ์สำคัญ (สูงสุด 2 ค่าบนการ์ด) */}
          {project.metrics && project.metrics.length > 0 && (
            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-border-subtle bg-surface/70 p-3.5">
              {project.metrics.slice(0, 2).map((metric) => (
                <div key={metric.label} className="min-w-0">
                  <dt className="truncate text-[11px] text-ink-muted">
                    {metric.label}
                  </dt>
                  <dd className="mt-0.5 break-words font-mono text-xs font-semibold leading-snug text-emeraldAccent tabular-nums sm:text-sm">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* แท็กเทคโนโลยี + ปุ่มอ่าน Case Study */}
        <div className="mt-6 border-t border-border-subtle pt-4">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted"
              >
                {tag}
              </span>
            ))}
          </div>

          <Link
            href={`/${locale}/projects/${project.slug}/`}
            aria-label={`${readCaseStudyLabel}: ${project.title}`}
            className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>{readCaseStudyLabel}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
