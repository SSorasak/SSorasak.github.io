'use client';

import { useState } from 'react';
import type { ProjectCategory, ProjectSummary } from '@/lib/content';
import type { Locale } from '@/lib/i18n';
import { filterCountLabel } from '@/lib/a11y-labels';
import { ProjectCard } from './ProjectCard';

const CATEGORIES: readonly ('All' | ProjectCategory)[] = [
  'All',
  'DA/BI',
  'DE',
  'DS/ML',
  'Research',
] as const;

interface ProjectsFilterProps {
  projects: ProjectSummary[];
  locale: Locale;
  filterAllLabel: string;
  readCaseStudyLabel: string;
  noProjectsLabel: string;
}

// ตัวกรองผลงานตามหมวดสายงาน (All, DA/BI, DE, DS/ML, Research)
export function ProjectsFilter({
  projects,
  locale,
  filterAllLabel,
  readCaseStudyLabel,
  noProjectsLabel,
}: ProjectsFilterProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>(
    'All'
  );

  const filtered =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const getCount = (cat: 'All' | ProjectCategory) =>
    cat === 'All'
      ? projects.length
      : projects.filter((p) => p.category === cat).length;

  return (
    <div>
      {/* ปุ่มตัวกรองตามหมวดหมู่ */}
      <div
        role="group"
        aria-label={locale === 'th' ? 'กรองผลงานตามหมวดหมู่' : 'Filter projects by category'}
        className="mb-8 flex flex-wrap gap-2"
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          const count = getCount(cat);
          const label = cat === 'All' ? filterAllLabel : cat === 'Research' && locale === 'th' ? 'งานวิจัย' : cat;

          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(cat)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'border-primary bg-primary text-white'
                  : 'border-border-subtle bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink'
              }`}
            >
              <span>{label}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-xs tabular-nums ${
                  isActive ? 'bg-white/20 text-white' : 'bg-surface text-ink-muted'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" className="mb-4 text-sm text-ink-muted">
        {filterCountLabel(locale, 'projects', filtered.length, projects.length)}
      </p>

      {/* รายการการ์ดผลงาน */}
      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              locale={locale}
              readCaseStudyLabel={readCaseStudyLabel}
              headingLevel="h2"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface-card p-10 text-center text-sm text-ink-muted">
          {noProjectsLabel}
        </div>
      )}
    </div>
  );
}
