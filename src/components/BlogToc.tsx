'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';
import type { TocHeading } from '@/lib/content';

interface BlogTocProps {
  headings: TocHeading[];
  title: string;
  /** โหมดแสดงผล: 'mobile' แบบพับเก็บได้ด้านบนบทความ หรือ 'desktop' แบบ Sticky + ScrollSpy ด้านข้าง */
  variant: 'mobile' | 'desktop';
}

// สารบัญบทความ (Table of Contents) รองรับทั้งแบบพับเก็บได้บนมือถือและแบบ ScrollSpy ติดตามหัวข้อบน Desktop
export function BlogToc({ headings, title, variant }: BlogTocProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (variant !== 'desktop' || headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings, variant]);

  if (headings.length === 0) return null;

  if (variant === 'mobile') {
    return (
      <details className="group mb-8 rounded-2xl border border-border-subtle bg-surface-card p-4 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <span className="inline-flex items-center gap-2">
            <List className="h-3.5 w-3.5 text-crimsonAccent" aria-hidden="true" />
            <span>{title}</span>
          </span>
          <ChevronDown
            className="h-4 w-4 text-ink-muted transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <nav aria-label={title} className="mt-3 border-t border-border-subtle pt-3">
          <ul className="space-y-2 text-sm">
            {headings.map((heading) => (
              <li
                key={heading.id}
                className={heading.level === 3 ? 'pl-3.5' : ''}
              >
                <a
                  href={`#${heading.id}`}
                  className="block rounded py-0.5 leading-snug text-ink-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    );
  }

  return (
    <aside className="hidden lg:col-span-4 lg:block">
      <div className="sticky top-24 rounded-2xl border border-border-subtle bg-surface-card p-5">
        <h2 className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
          <List className="h-3.5 w-3.5 text-crimsonAccent" aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <nav aria-label={title}>
          <ul className="space-y-1.5 text-sm">
            {headings.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <li
                  key={heading.id}
                  className={heading.level === 3 ? 'pl-3.5' : ''}
                >
                  <a
                    href={`#${heading.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`block rounded-md border-l-2 py-1 pl-2.5 leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'border-primary bg-primary/5 font-medium text-primary'
                        : 'border-transparent text-ink-muted hover:border-border-subtle hover:text-ink'
                    }`}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
