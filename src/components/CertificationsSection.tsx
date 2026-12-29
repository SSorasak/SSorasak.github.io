'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Award, ExternalLink, Search, X } from 'lucide-react';
import type {
  Certification,
  CertificationCategory,
  CertificationSubCategory,
} from '@/lib/content';
import type { Locale } from '@/lib/i18n';

const PAGE_SIZE = 12;

// Related skills, not an assertion that a credential was used on a project.
const RELATED_CASES: Record<string, string> = {
  '1': 'healthcare-executive-bi-suite',
  '2': 'predictive-maintenance-medical-devices',
  '3': 'healthcare-executive-bi-suite',
  '4': 'healthcare-executive-bi-suite',
  '5': 'predictive-maintenance-medical-devices',
  '10': 'predictive-maintenance-medical-devices',
  '11': 'predictive-maintenance-medical-devices',
};

const TH_CATEGORY_LABELS: Record<string, string> = {
  Professional: 'วิชาชีพ',
  'CMU Data & AI': 'มช. ข้อมูลและ AI',
  'CMU Professional': 'มช. วิชาชีพ',
};

const CERT_CATEGORIES: readonly ('All' | CertificationCategory)[] = [
  'All',
  'Professional',
  'Google Cloud',
  'CMU Data & AI',
  'CMU Professional',
  'TH-AI Passport',
  'ThaiMOOC',
] as const;

// ลำดับกลุ่มย่อยสำหรับหมวดหมู่ TH-AI Passport
const TH_AI_SUBCATEGORIES: readonly ('All' | CertificationSubCategory)[] = [
  'All',
  'Microsoft',
  'Google',
  'Anthropic',
  'OpenAI',
  'TH-AI Passport',
] as const;

interface CertificationsSectionProps {
  certifications: Certification[];
  locale: Locale;
  featuredLabel: string;
  allLabel: string;
  filterAllLabel: string;
  verifyLabel: string;
  searchPlaceholder: string;
  showMoreLabel: string;
  showingCountTemplate: string;
  noCertsFoundLabel: string;
}

// ส่วนแสดงใบรับรองทั้งหมด แบ่งเป็น Featured ด้านบน (พิมพ์ลง PDF ได้) และรายการทั้งหมดพร้อม Search + Filter + Show More (ซ่อนตอนพิมพ์)
export function CertificationsSection({
  certifications,
  locale,
  featuredLabel,
  allLabel,
  filterAllLabel,
  verifyLabel,
  searchPlaceholder,
  showMoreLabel,
  showingCountTemplate,
  noCertsFoundLabel,
}: CertificationsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<
    'All' | CertificationCategory
  >('All');
  const [activeSubCategory, setActiveSubCategory] = useState<
    'All' | CertificationSubCategory
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchRef = useRef<HTMLInputElement>(null);
  const firstAddedRef = useRef<HTMLDivElement>(null);
  const [nextFocusIndex, setNextFocusIndex] = useState<number | null>(null);
  const isThai = locale === 'th';

  const categoryLabel = (category: string) =>
    isThai ? TH_CATEGORY_LABELS[category] || category : category;
  const verificationName = (cert: Certification) =>
    isThai
      ? `${verifyLabel}: ${cert.title} (เปิดแท็บใหม่)`
      : `${verifyLabel}: ${cert.title} (opens in a new tab)`;
  const caseLabel = (slug: string) =>
    slug === 'healthcare-executive-bi-suite'
      ? isThai ? 'กรณีศึกษา BI ที่เกี่ยวข้อง' : 'Related BI case study'
      : isThai ? 'กรณีศึกษา ML ที่เกี่ยวข้อง' : 'Related ML case study';

  useEffect(() => {
    if (nextFocusIndex !== null) firstAddedRef.current?.focus();
  }, [nextFocusIndex]);

  const featuredCerts = useMemo(
    () => certifications.filter((c) => c.featured),
    [certifications]
  );

  // รายการใบรับรองในหมวดหมู่หลักที่กำลังเลือก (สำหรับสร้างและนับจำนวนกลุ่มย่อย)
  const categoryCerts = useMemo(
    () =>
      activeCategory === 'All'
        ? certifications
        : certifications.filter((c) => c.category === activeCategory),
    [activeCategory, certifications]
  );

  // สร้างรายการกลุ่มย่อยตามหมวดหมู่ที่เลือก (รองรับทั้ง TH-AI Passport และ ThaiMOOC)
  const subCategories: readonly ('All' | CertificationSubCategory)[] = useMemo(() => {
    if (activeCategory === 'TH-AI Passport') {
      return TH_AI_SUBCATEGORIES;
    }
    if (activeCategory === 'ThaiMOOC') {
      const seen = new Set<string>();
      const orgs: string[] = [];
      for (const c of categoryCerts) {
        const sub = c.subCategory || c.issuer;
        if (sub && !seen.has(sub)) {
          seen.add(sub);
          orgs.push(sub);
        }
      }
      return ['All', ...orgs];
    }
    return [];
  }, [activeCategory, categoryCerts]);

  const hasSubCategories = subCategories.length > 1;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCerts = useMemo(() => {
    return certifications.filter((c) => {
      if (activeCategory !== 'All' && c.category !== activeCategory) {
        return false;
      }
      if (hasSubCategories && activeSubCategory !== 'All') {
        const fallbackSub =
          activeCategory === 'TH-AI Passport' ? 'TH-AI Passport' : c.issuer;
        if ((c.subCategory ?? fallbackSub) !== activeSubCategory) {
          return false;
        }
      }
      if (normalizedQuery) {
        const haystack =
          `${c.title} ${c.issuer} ${c.category} ${c.subCategory ?? ''}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });
  }, [
    activeCategory,
    activeSubCategory,
    certifications,
    hasSubCategories,
    normalizedQuery,
  ]);

  const visibleCerts = filteredCerts.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredCerts.length - visibleCerts.length);

  const getCount = (cat: 'All' | CertificationCategory) =>
    cat === 'All'
      ? certifications.length
      : certifications.filter((c) => c.category === cat).length;

  const getSubCount = (sub: 'All' | CertificationSubCategory) => {
    if (sub === 'All') return categoryCerts.length;
    return categoryCerts.filter((c) => {
      const fallbackSub =
        activeCategory === 'TH-AI Passport' ? 'TH-AI Passport' : c.issuer;
      return (c.subCategory ?? fallbackSub) === sub;
    }).length;
  };

  const handleCategoryChange = (cat: 'All' | CertificationCategory) => {
    setActiveCategory(cat);
    setActiveSubCategory('All');
    setVisibleCount(PAGE_SIZE);
    setNextFocusIndex(null);
  };

  const handleSubCategoryChange = (sub: 'All' | CertificationSubCategory) => {
    setActiveSubCategory(sub);
    setVisibleCount(PAGE_SIZE);
    setNextFocusIndex(null);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
    setNextFocusIndex(null);
  };

  const formatPeriod = (cert: Certification) => {
    const monthStr = locale === 'th' ? cert.monthTh || cert.month : cert.month;
    return monthStr ? `${monthStr} ${cert.year}` : String(cert.year);
  };

  const showingText = showingCountTemplate
    .replace('{shown}', String(visibleCerts.length))
    .replace('{total}', String(filteredCerts.length));

  return (
    <div className="space-y-10">
      {/* ส่วนที่ 1: Featured Certifications (แสดงทั้งบนหน้าเว็บและตอนสั่งพิมพ์ PDF) */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full bg-crimsonAccent"
            aria-hidden="true"
          />
          <h3 className="text-base font-semibold text-ink">
            {featuredLabel}{' '}
            <span className="font-mono text-xs font-normal text-ink-muted tabular-nums">
              ({featuredCerts.length})
            </span>
          </h3>
        </div>

        <p className="mb-4 text-sm leading-relaxed text-ink-muted">
          {isThai
            ? 'คัดสรรใบรับรองด้านการวิเคราะห์ข้อมูล, BI, ระบบอัตโนมัติ และ Machine Learning พร้อมกรณีศึกษาที่แสดงทักษะในสาขาที่เกี่ยวข้อง'
            : 'Selected credentials in data analytics, BI, automation and machine learning, with case studies illustrating related skill areas.'}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCerts.map((cert) => (
            <div
              key={cert.id}
              className="print-avoid-break flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-4 transition-colors hover:border-primary/40"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-emeraldAccent/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emeraldAccent">
                    <Award className="h-3 w-3" aria-hidden="true" />
                    {categoryLabel(cert.category)}
                  </span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {formatPeriod(cert)}
                  </span>
                </div>
                <h4 className="text-sm font-semibold leading-snug text-ink">
                  {cert.title}
                </h4>
                <p className="mt-1 text-xs text-ink-muted">{cert.issuer}</p>
              </div>

              {cert.url && (
                <div className="no-print mt-3 border-t border-border-subtle pt-2.5">
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={verificationName(cert)}
                    className="inline-flex items-center gap-1 rounded text-xs font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span>{verifyLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              )}
              {RELATED_CASES[String(cert.id)] && (
                <Link
                  href={`/${locale}/projects/${RELATED_CASES[String(cert.id)]}/`}
                  aria-label={`${caseLabel(RELATED_CASES[String(cert.id)])}: ${cert.title}`}
                  className="no-print mt-2 rounded text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {caseLabel(RELATED_CASES[String(cert.id)])} →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ส่วนที่ 2: All Certifications พร้อม Search + Category Filter + Show More (ซ่อนตอนพิมพ์ PDF เพื่อไม่ให้เรซูเม่ยาวเกินไป) */}
      <div className="no-print">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-ink">
            {allLabel}{' '}
            <span className="font-mono text-xs font-normal text-ink-muted tabular-nums">
              ({certifications.length})
            </span>
          </h3>

          {/* ช่องค้นหาใบรับรอง */}
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-lg border border-border-subtle bg-surface-card py-2 pl-9 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  handleSearchChange('');
                  searchRef.current?.focus();
                }}
                aria-label={isThai ? 'ล้างการค้นหา' : 'Clear search'}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* ปุ่มตัวกรองหมวดหมู่หลัก */}
        <div
          role="group"
          aria-label={isThai ? 'หมวดหมู่ใบรับรอง' : 'Certification categories'}
          className="mb-4 flex flex-wrap gap-1.5"
        >
          {CERT_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            const label = cat === 'All' ? filterAllLabel : categoryLabel(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleCategoryChange(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle bg-surface-card text-ink-muted hover:border-primary/40 hover:text-ink'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded px-1 font-mono text-[11px] tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-surface text-ink-muted'
                  }`}
                >
                  {getCount(cat)}
                </span>
              </button>
            );
          })}
        </div>

        {/* ตัวกรองกลุ่มย่อยเฉพาะเมื่อเลือกหมวดที่มีกลุ่มย่อย (TH-AI Passport / ThaiMOOC) */}
        {hasSubCategories && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-surface/60 px-3.5 py-2.5">
            <span className="text-xs font-medium text-ink-muted">
              {activeCategory === 'ThaiMOOC'
                ? locale === 'th'
                  ? 'หน่วยงาน:'
                  : 'Institution:'
                : locale === 'th'
                  ? 'กลุ่มย่อย:'
                  : 'Provider:'}
            </span>
            <div
              role="group"
              aria-label={isThai ? `หมวดหมู่ย่อย ${categoryLabel(activeCategory)}` : `${activeCategory} sub-category filter`}
              className="flex flex-wrap gap-1.5"
            >
              {subCategories.map((sub) => {
                const isActive = activeSubCategory === sub;
                const label = sub === 'All' ? filterAllLabel : sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSubCategoryChange(sub)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'border-emeraldAccent bg-emeraldAccent/15 text-emeraldAccent'
                        : 'border-border-subtle bg-surface-card text-ink-muted hover:border-emeraldAccent/40 hover:text-ink'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`rounded px-1 font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'bg-emeraldAccent/20 text-emeraldAccent'
                          : 'bg-surface text-ink-muted'
                      }`}
                    >
                      {getSubCount(sub)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={visibleCerts.length === 0
            ? 'rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-ink-muted'
            : 'mb-3 font-mono text-xs text-ink-muted tabular-nums'}
        >
          {visibleCerts.length === 0 ? noCertsFoundLabel : showingText}
        </p>
        {/* รายการใบรับรองแบบแบ่งหน้า (Show More ทีละ 12 รายการ) */}
        {visibleCerts.length > 0 ? (
          <>
            <div className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
              {visibleCerts.map((cert, index) => (
                <div
                  key={cert.id}
                  ref={nextFocusIndex === index ? firstAddedRef : undefined}
                  tabIndex={-1}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-ink">
                        {cert.title}
                      </span>
                      {cert.featured && (
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full bg-crimsonAccent"
                          title={isThai ? 'ใบรับรองแนะนำ' : 'Featured'}
                          role="img"
                          aria-label={isThai ? 'ใบรับรองแนะนำ' : 'Featured'}
                        />
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span>{cert.issuer}</span>
                      {cert.issuer !== cert.category && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">
                            {categoryLabel(cert.category)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      {formatPeriod(cert)}
                    </span>
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={verificationName(cert)}
                        className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/40 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span>{verifyLabel}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* สรุปจำนวนที่แสดง + ปุ่ม Show more */}
            <div className="mt-4 flex justify-end">
              {remainingCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNextFocusIndex(visibleCerts.length);
                    setVisibleCount((prev) => prev + PAGE_SIZE);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{showMoreLabel}</span>
                  <span className="font-mono text-ink-muted tabular-nums">
                    (+{Math.min(PAGE_SIZE, remainingCount)})
                  </span>
                </button>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
