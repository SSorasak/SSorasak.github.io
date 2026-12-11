'use client';

import { useState } from 'react';
import { Award, ExternalLink } from 'lucide-react';
import type {
  Certification,
  CertificationCategory,
  CertificationSubCategory,
} from '@/lib/content';
import type { Locale } from '@/lib/i18n';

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
}

// ส่วนแสดงใบรับรองทั้งหมด แบ่งเป็น Featured ด้านบน และตัวกรองตามหมวดหมู่ด้านล่างพร้อมลิงก์ตรวจสอบจริง
export function CertificationsSection({
  certifications,
  locale,
  featuredLabel,
  allLabel,
  filterAllLabel,
  verifyLabel,
}: CertificationsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<
    'All' | CertificationCategory
  >('All');
  const [activeSubCategory, setActiveSubCategory] = useState<
    'All' | CertificationSubCategory
  >('All');

  const featuredCerts = certifications.filter((c) => c.featured);

  // รายการใบรับรองในหมวดหมู่หลักที่กำลังเลือก (สำหรับสร้างและนับจำนวนกลุ่มย่อย)
  const categoryCerts =
    activeCategory === 'All'
      ? certifications
      : certifications.filter((c) => c.category === activeCategory);

  // สร้างรายการกลุ่มย่อยตามหมวดหมู่ที่เลือก (รองรับทั้ง TH-AI Passport และ ThaiMOOC)
  const subCategories: readonly ('All' | CertificationSubCategory)[] = (() => {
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
  })();

  const hasSubCategories = subCategories.length > 1;

  const filteredCerts = certifications.filter((c) => {
    if (activeCategory === 'All') return true;
    if (c.category !== activeCategory) return false;
    if (hasSubCategories && activeSubCategory !== 'All') {
      const fallbackSub =
        activeCategory === 'TH-AI Passport' ? 'TH-AI Passport' : c.issuer;
      return (c.subCategory ?? fallbackSub) === activeSubCategory;
    }
    return true;
  });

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
  };

  const formatPeriod = (cert: Certification) => {
    const monthStr = locale === 'th' ? cert.monthTh || cert.month : cert.month;
    return monthStr ? `${monthStr} ${cert.year}` : String(cert.year);
  };

  return (
    <div className="space-y-10">
      {/* ส่วนที่ 1: Featured Certifications */}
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
                    {cert.category}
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary-hover"
                  >
                    <span>{verifyLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ส่วนที่ 2: All Certifications พร้อม Category Filter Tabs */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-semibold text-ink">
            {allLabel}{' '}
            <span className="font-mono text-xs font-normal text-ink-muted tabular-nums">
              ({certifications.length})
            </span>
          </h3>

          <div
            role="tablist"
            aria-label="Certification categories"
            className="no-print flex flex-wrap gap-1.5"
          >
            {CERT_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              const label = cat === 'All' ? filterAllLabel : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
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
        </div>

        {/* ตัวกรองกลุ่มย่อยเฉพาะเมื่อเลือกหมวดที่มีกลุ่มย่อย (TH-AI Passport / ThaiMOOC) */}
        {hasSubCategories && (
          <div className="no-print mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-surface/60 px-3.5 py-2.5">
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
              role="tablist"
              aria-label={`${activeCategory} sub-category filter`}
              className="flex flex-wrap gap-1.5"
            >
              {subCategories.map((sub) => {
                const isActive = activeSubCategory === sub;
                const label = sub === 'All' ? filterAllLabel : sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSubCategory(sub)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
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

        <div className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
          {filteredCerts.map((cert) => (
            <div
              key={cert.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-ink">
                    {cert.title}
                  </span>
                  {cert.featured && (
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full bg-crimsonAccent"
                      title="Featured"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span>{cert.issuer}</span>
                  {cert.issuer !== cert.category && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[11px]">
                        {cert.category}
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
                    className="no-print inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/40 hover:text-primary-hover"
                  >
                    <span>{verifyLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
