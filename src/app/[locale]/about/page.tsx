import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Globe,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { CertificationsSection } from '@/components/CertificationsSection';
import { JsonLd } from '@/components/JsonLd';
import { ResumeActions } from '@/components/ResumeActions';
import { SectionHeading } from '@/components/SectionHeading';
import {
  getCertifications,
  getFeaturedCertifications,
  getProfile,
} from '@/lib/content';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import { buildPageMetadata, buildProfilePageJsonLd } from '@/lib/seo';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  const profile = getProfile(locale);

  return buildPageMetadata({
    locale,
    title: `${dict.about.title} — ${profile.name}`,
    description: dict.about.subtitle,
    path: 'about',
    hasCounterpart: true,
    type: 'profile',
  });
}

// หน้าประวัติและ Web Resume ที่รองรับการสั่งพิมพ์เป็น PDF สวยงาม พร้อมประสบการณ์ การศึกษา งานวิจัย ทักษะ และใบรับรองทั้งหมด
export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const certifications = getCertifications();
  // ส่งเฉพาะ Featured Certifications เข้า JSON-LD เพื่อลดขนาด HTML ของหน้า About
  const featuredCerts = getFeaturedCertifications();
  const profilePageJsonLd = buildProfilePageJsonLd(
    profile,
    locale,
    featuredCerts
  );
  const certificationsSubtitle = dict.about.certificationsSubtitleTemplate.replace(
    '{count}',
    String(certifications.length)
  );

  return (
    <>
      <JsonLd data={profilePageJsonLd} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ส่วนหัว Resume + ปุ่มพิมพ์ / ดาวน์โหลด PDF */}
        <header className="mb-12 flex flex-col gap-6 border-b border-border-subtle pb-10 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <img
              src={profile.avatar || '/images/profile.jpg'}
              alt={profile.name}
              width={96}
              height={96}
              className="h-24 w-24 shrink-0 rounded-2xl border border-border-subtle object-cover object-top"
            />
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-1 w-6 rounded-full bg-crimsonAccent"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  {dict.about.title}
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {profile.name}
              </h1>
              {profile.nativeName && (
                <p className="mt-0.5 text-sm text-ink-muted">
                  {profile.nativeName}
                </p>
              )}
              <p className="mt-2 text-base font-medium text-primary">
                {profile.role}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {profile.location}
                </span>
                <span>{profile.contact.email}</span>
              </div>
            </div>
          </div>

          <ResumeActions
            printLabel={dict.about.printResume}
            downloadLabel={dict.about.downloadPdf}
            resumePdfUrl={profile.contact.resumePdfUrl || undefined}
          />
        </header>

        {/* แนะนำตัว + จุดแข็ง (Statistics + CS Hybrid) */}
        <section className="mb-14 space-y-6">
          <div className="space-y-4 text-base leading-relaxed text-ink-muted">
            {profile.about.summary.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {profile.about.valuePropositions.length > 0 && (
            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              {profile.about.valuePropositions.map((vp) => (
                <div
                  key={vp.title}
                  className="print-avoid-break rounded-2xl border border-border-subtle bg-surface-card p-5"
                >
                  <h2 className="text-sm font-semibold text-ink">{vp.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {vp.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ประสบการณ์การทำงาน (Timeline) */}
        <section className="mb-14">
          <SectionHeading title={dict.about.experienceTitle} />

          <div className="relative space-y-6 border-l border-border-subtle pl-6">
            {profile.experience.map((exp, index) => (
              <article
                key={`${exp.company}-${exp.role}-${index}`}
                className="print-avoid-break relative rounded-2xl border border-border-subtle bg-surface-card p-6"
              >
                {/* จุด Timeline */}
                <span
                  className={`absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-surface ${
                    index === 0 ? 'bg-emeraldAccent' : 'bg-primary'
                  }`}
                  aria-hidden="true"
                />

                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">
                      {exp.role}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{exp.company}</span>
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs font-medium text-ink tabular-nums">
                      {exp.period}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {[exp.duration, exp.industry].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>

                {exp.summary && (
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {exp.summary}
                  </p>
                )}

                {exp.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-ink-muted">
                    {exp.highlights.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emeraldAccent"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.tools.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
                    {exp.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* การศึกษาและวิทยานิพนธ์ */}
        <section className="mb-14">
          <SectionHeading
            title={dict.about.educationTitle}
            accent="primary"
          />

          <div className="print-avoid-break rounded-2xl border border-border-subtle bg-surface-card p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-semibold text-ink">
                  <GraduationCap
                    className="h-5 w-5 text-primary"
                    aria-hidden="true"
                  />
                  <span>{profile.education.degree}</span>
                </h3>
                {profile.education.minor && (
                  <p className="mt-1 text-sm font-medium text-ink-muted">
                    {profile.education.minor}
                  </p>
                )}
                <p className="mt-1 text-sm text-ink-muted">
                  {profile.education.faculty} · {profile.education.institution}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-xs font-medium text-ink tabular-nums">
                  {profile.education.period}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-emeraldAccent tabular-nums">
                  {dict.about.gpaLabel}: {profile.education.gpa}
                  {profile.education.honors
                    ? ` · ${profile.education.honors}`
                    : ''}
                </p>
              </div>
            </div>

            {profile.education.thesisTitle && (
              <div className="mt-4 rounded-xl border border-border-subtle bg-surface/70 p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  {dict.about.thesisLabel}
                </p>
                <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
                  {profile.education.thesisTitle}
                </p>
              </div>
            )}

            {profile.education.courseworkHighlights.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {profile.education.courseworkHighlights.map((course) => (
                  <span
                    key={course}
                    className="rounded-md bg-surface px-2.5 py-1 text-xs text-ink-muted"
                  >
                    {course}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ผลงานวิจัยตีพิมพ์ */}
        {profile.publications.length > 0 && (
          <section className="mb-14">
            <SectionHeading
              title={dict.about.publicationTitle}
              accent="crimson"
            />

            <div className="space-y-4">
              {profile.publications.map((pub) => (
                <article
                  key={pub.title}
                  className="print-avoid-break rounded-2xl border border-border-subtle bg-surface-card p-6"
                >
                  <div className="flex items-start gap-3">
                    <BookOpen
                      className="mt-1 h-5 w-5 shrink-0 text-crimsonAccent"
                      aria-hidden="true"
                    />
                    <div className="space-y-2">
                      <h3 className="text-base font-semibold leading-snug text-ink">
                        {pub.title}
                      </h3>
                      <p className="text-xs font-medium text-primary">
                        {pub.journal} · {pub.volume}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {pub.role} · {pub.institution}
                      </p>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {pub.summary}
                      </p>
                      {pub.url && (
                        <div className="no-print pt-1">
                          <a
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:border-primary/40 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            <span>{dict.about.readPublication}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ทักษะทางเทคนิค + ทักษะทางภาษา */}
        <section className="mb-14">
          <SectionHeading
            title={dict.about.skillsTitle}
            accent="emerald"
          />

          <div className="grid gap-4 md:grid-cols-2">
            {profile.skills.map((group) => (
              <div
                key={group.category}
                className="print-avoid-break rounded-2xl border border-border-subtle bg-surface-card p-5"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Layers
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>{group.category}</span>
                  </h3>
                  {group.level && (
                    <span className="rounded bg-emeraldAccent/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emeraldAccent">
                      {group.level}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* จุดแข็งและทักษะการทำงาน (Soft Skills) */}
          {profile.softSkills && profile.softSkills.length > 0 && (
            <div className="print-avoid-break mt-6 rounded-2xl border border-border-subtle bg-surface-card p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                <Sparkles className="h-4 w-4 text-emeraldAccent" aria-hidden="true" />
                <span>{dict.about.softSkillsTitle}</span>
              </h3>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {profile.softSkills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-start gap-2 text-sm text-ink-muted"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emeraldAccent"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ทักษะทางภาษา (ระบุตามความเป็นจริงอย่างซื่อสัตย์) */}
          <div className="print-avoid-break mt-6 rounded-2xl border border-border-subtle bg-surface-card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{dict.about.languagesTitle}</span>
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.languages.map((lang) => (
                <div
                  key={lang.name}
                  className="rounded-xl border border-border-subtle bg-surface/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {lang.name}
                    </span>
                    <span className="font-mono text-xs font-medium text-emeraldAccent">
                      {lang.level}
                    </span>
                  </div>
                  {lang.note && (
                    <p className="mt-1 text-xs text-ink-muted">{lang.note}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ใบรับรองทั้งหมด */}
        <section>
          <SectionHeading
            title={dict.about.certificationsTitle}
            subtitle={certificationsSubtitle}
            accent="crimson"
          />

          <CertificationsSection
            certifications={certifications}
            locale={locale}
            featuredLabel={dict.about.featuredCertsLabel}
            allLabel={dict.about.allCertsLabel}
            filterAllLabel={dict.about.filterAll}
            verifyLabel={dict.about.verifyCredential}
            searchPlaceholder={dict.about.searchCertsPlaceholder}
            showMoreLabel={dict.about.showMoreCerts}
            showingCountTemplate={dict.about.showingCountTemplate}
            noCertsFoundLabel={dict.about.noCertsFound}
          />
        </section>
      </div>
    </>
  );
}
