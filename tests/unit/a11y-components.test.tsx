import { describe, expect, it, vi } from 'vitest';
import type { AnchorHTMLAttributes } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Navbar } from '@/components/Navbar';
import { BlogFilter } from '@/components/BlogFilter';
import { ProjectsFilter } from '@/components/ProjectsFilter';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getDictionary } from '@/lib/i18n';
import { getBlogPostSummaries } from '@/lib/content';

vi.mock('next/navigation', () => ({
  usePathname: () => '/th/blog/ai-recursive-self-improvement-rsi-2026/',
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props}>{children}</a>
  ),
}));
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme: vi.fn() }),
}));

describe('Bilingual navigation and filter accessibility markup', () => {
  it('renders localized navigation landmarks and a controlled, hidden mobile menu', () => {
    const html = renderToStaticMarkup(
      <Navbar locale="th" navLabels={getDictionary('th').nav} availableTranslations={{ projects: [], blog: [] }} />
    );
    expect(html).toContain('aria-label="เมนูนำทางหลัก"');
    expect(html).toContain('aria-label="เมนูนำทางบนมือถือ"');
    expect(html).toContain('aria-controls="mobile-navigation-menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/id="mobile-navigation-menu"[^>]*hidden=""/);
  });
  it('gives the language switch an actual safe link even before hydration', () => {
    const html = renderToStaticMarkup(
      <LanguageSwitcher
        locale="th"
        label={getDictionary('th').nav.switchLanguage}
        availableTranslations={{ projects: [], blog: ['ai-recursive-self-improvement-rsi-2026'] }}
      />
    );
    expect(html).toContain('href="/en/blog/ai-recursive-self-improvement-rsi-2026/"');
    expect(html).toMatch(/hreflang="en"/i);
    const fallback = renderToStaticMarkup(
      <LanguageSwitcher locale="th" label="เลือกภาษา" availableTranslations={{ projects: [], blog: [] }} />
    );
    expect(fallback).toContain('href="/en/blog/"');
  });
  it('announces current counts for Thai filter results and localizes blog tags', () => {
    const dict = getDictionary('th');
    const posts = getBlogPostSummaries('th');
    const html = renderToStaticMarkup(
      <BlogFilter posts={posts} locale="th" filterAllLabel={dict.blog.filterAll} readingTimeSuffix={dict.blog.readingTimeSuffix} noPostsLabel={dict.blog.noPosts} />
    );
    expect(html).toContain('aria-label="กรองบทความตามหัวข้อ"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('#งานวิจัย AI');
    expect(html).toContain(`แสดงบทความ ${posts.length} จาก ${posts.length} รายการ`);
    const empty = renderToStaticMarkup(
      <ProjectsFilter projects={[]} locale="th" filterAllLabel={dict.projects.filterAll} readCaseStudyLabel={dict.projects.readCaseStudy} noProjectsLabel={dict.projects.noProjects} />
    );
    expect(empty).toContain('aria-label="กรองผลงานตามหมวดหมู่"');
    expect(empty).toContain('แสดงผลงาน 0 จาก 0 รายการ');
    expect(empty).toContain(dict.projects.noProjects);
    expect(empty).toContain('งานวิจัย');
  });
});
