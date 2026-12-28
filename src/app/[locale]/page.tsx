import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { ProjectCard } from '@/components/ProjectCard';
import { SectionHeading } from '@/components/SectionHeading';
import {
  getBlogPostSummaries,
  getFeaturedCertifications,
  getProfile,
  getProjectSummaries,
} from '@/lib/content';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import {
  buildPageMetadata,
  buildPersonJsonLd,
  buildWebsiteJsonLd,
} from '@/lib/seo';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const profile = getProfile(locale);

  return buildPageMetadata({
    locale,
    title: `${profile.name} — ${profile.role}`,
    description: profile.tagline,
    path: '',
    hasCounterpart: true,
    type: 'website',
  });
}

// หน้าแรก (Home) ของพอร์ตโฟลิโอ: Hero, Key Highlights, Featured Projects, Services, Latest Blog และ Direct Contact CTA
export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const allProjects = await getProjectSummaries(locale);
  // แสดง Featured Projects ครบ 4 ชิ้นใน 2x2 Grid เพื่อให้งานวิจัยตีพิมพ์ขึ้นหน้าแรกด้วย
  const featuredProjects = allProjects.filter((p) => p.featured).slice(0, 4);

  const allPosts = await getBlogPostSummaries(locale);
  // ให้ความสำคัญกับบทความ featured (สาย Data/BI/SQL) ขึ้นก่อน แล้วจึงเรียงตามวันที่ล่าสุด
  const latestPosts = [...allPosts]
    .sort((a, b) => {
      const featuredDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featuredDiff !== 0) return featuredDiff;
      return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    })
    .slice(0, 3);
  const featuredCerts = getFeaturedCertifications();

  const personJsonLd = buildPersonJsonLd(profile, locale, featuredCerts);
  const websiteJsonLd = buildWebsiteJsonLd(locale);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(locale === 'th' ? 'th-TH' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>
      <JsonLd data={[personJsonLd, websiteJsonLd]} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 1. Hero Section */}
        <section className="py-10 sm:py-14 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              {/* Badge สถานะ Open to Work สีเขียว Emerald */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emeraldAccent/30 bg-emeraldAccent/10 px-3.5 py-1.5 text-xs font-medium text-emeraldAccent">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emeraldAccent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emeraldAccent" />
                </span>
                <span>{profile.availabilityBadge || dict.common.openToWork}</span>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  {profile.hero.greeting}
                </p>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
                  {profile.hero.headline}
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                  {profile.hero.subheadline}
                </p>
              </div>

              {/* ปุ่ม CTA หลัก: ดูผลงาน, ดาวน์โหลด CV, ดูเรซูเม่ และติดต่อร่วมงาน */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/${locale}/projects/`}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{profile.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {profile.contact.resumePdfUrl && (
                  <a
                    href={profile.contact.resumePdfUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Download className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{dict.home.downloadCv}</span>
                  </a>
                )}
                <Link
                  href={`/${locale}/about/`}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{dict.home.viewResume}</span>
                </Link>
                <Link
                  href={`/${locale}/contact/`}
                  className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-3 text-sm font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{profile.hero.secondaryCta}</span>
                </Link>
              </div>

              {/* ข้อมูลที่อยู่ + ลิงก์ด่วน */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-crimsonAccent" aria-hidden="true" />
                  <span>{profile.location}</span>
                </span>
                {profile.contact.email && (
                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{profile.contact.email}</span>
                  </a>
                )}
                {profile.contact.linkedin && (
                  <a
                    href={profile.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                  >
                    <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {profile.contact.github && (
                  <a
                    href={profile.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>

            {/* รูปโปรไฟล์และการ์ดสรุปตัวตนแบบ Bento */}
            <div className="min-w-0 lg:col-span-5">
              <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-3xl border border-border-subtle bg-surface-card p-3 shadow-sm sm:max-w-sm lg:ml-auto lg:mr-0">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-surface">
                  <img
                    src={profile.avatar || '/images/profile.jpg'}
                    alt={`${profile.name} — ${profile.role}`}
                    width={400}
                    height={400}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 px-2 pb-1">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {profile.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-ink-muted">
                      {profile.role}
                    </p>
                  </div>
                  <Link
                    href={`/${locale}/about/`}
                    className="mt-0.5 shrink-0 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/40"
                  >
                    {dict.nav.about} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Key Highlights (4 ตัวเลขจริงแบบ Bento Grid) */}
        <section aria-label="Key highlights" className="py-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border-subtle bg-surface-card p-5 transition-colors hover:border-emeraldAccent/40"
              >
                <p className="font-mono text-2xl font-bold tracking-tight text-emeraldAccent tabular-nums sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  {item.label}
                </p>
                {item.detail && (
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-muted">
                    {item.detail}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 3. Featured Projects (4 ชิ้นแบบ 2x2 Grid) */}
        <section className="py-14">
          <SectionHeading
            title={dict.home.featuredProjectsTitle}
            subtitle={dict.home.featuredProjectsSubtitle}
            actionLabel={dict.home.viewAllProjects}
            actionHref={`/${locale}/projects/`}
          />

          <div className="grid gap-6 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                locale={locale}
                readCaseStudyLabel={dict.projects.readCaseStudy}
              />
            ))}
          </div>
        </section>

        {/* 4. Services / How I Can Help */}
        <section className="py-14">
          <SectionHeading
            title={dict.home.servicesTitle}
            subtitle={dict.home.servicesSubtitle}
            accent="primary"
          />

          <div className="grid gap-6 md:grid-cols-3">
            {profile.services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-6"
              >
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-ink">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {service.description}
                  </p>

                  {service.deliverables.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emeraldAccent"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {service.tools.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
                    {service.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 5. Latest Blog Posts */}
        {latestPosts.length > 0 && (
          <section className="py-14">
            <SectionHeading
              title={dict.home.latestBlogTitle}
              subtitle={dict.home.latestBlogSubtitle}
              actionLabel={dict.home.viewAllPosts}
              actionHref={`/${locale}/blog/`}
              accent="emerald"
            />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface-card transition-all hover:border-primary/40 hover:shadow-sm"
                >
                  {post.coverImage && (
                    <Link
                      href={`/${locale}/blog/${post.slug}/`}
                      className="block aspect-video w-full overflow-hidden border-b border-border-subtle bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </Link>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <time dateTime={post.publishedAt}>
                            {formatDate(post.publishedAt)}
                          </time>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {post.readingTimeMinutes} {dict.blog.readingTimeSuffix}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">
                        <Link
                          href={`/${locale}/blog/${post.slug}/`}
                          className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                        {post.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <Link
                        href={`/${locale}/blog/${post.slug}/`}
                        aria-label={post.title}
                        className="rounded text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 6. Direct Contact CTA */}
        <section className="py-12">
          <div className="rounded-3xl border border-border-subtle bg-surface-card p-8 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-1 w-6 rounded-full bg-crimsonAccent"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                    {dict.contact.title}
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {dict.home.contactCtaTitle}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                  {dict.home.contactCtaSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/${locale}/contact/`}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.home.contactCtaButton}</span>
                </Link>
                {profile.contact.linkedin && (
                  <a
                    href={profile.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
