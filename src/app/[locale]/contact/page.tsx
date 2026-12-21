import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { CopyEmailButton } from '@/components/CopyEmailButton';
import { SectionHeading } from '@/components/SectionHeading';
import { getProfile } from '@/lib/content';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';

interface ContactPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    title: dict.contact.title,
    description: dict.contact.subtitle,
    path: 'contact',
    hasCounterpart: true,
    type: 'website',
  });
}

// หน้าช่องทางติดต่อโดยตรง (Email พร้อมปุ่ม Copy, LinkedIn, GitHub, Location และ LINE หากตั้งค่าไว้)
export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const { contact } = profile;
  const linkedinDisplay = contact.linkedin
    ? contact.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com/i, '') ||
      contact.linkedin
    : '';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        as="h1"
        title={dict.contact.title}
        subtitle={dict.contact.subtitle}
      />

      {/* สถานะพร้อมรับงาน + หมายเหตุเวลาตอบกลับ */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emeraldAccent/30 bg-emeraldAccent/5 px-5 py-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-emeraldAccent">
          <span className="h-2.5 w-2.5 rounded-full bg-emeraldAccent" aria-hidden="true" />
          <span>{profile.availabilityBadge || dict.common.openToWork}</span>
        </div>
        <p className="text-xs text-ink-muted">{dict.contact.responseNote}</p>
      </div>

      {/* การ์ดช่องทางติดต่อตรง */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Email Card พร้อมปุ่มคัดลอกคลิกเดียว */}
        {contact.email && (
          <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card p-6 sm:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                    {dict.contact.emailLabel}
                  </p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-0.5 block font-mono text-base font-semibold text-ink transition-colors hover:text-primary sm:text-lg"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <CopyEmailButton
                  email={contact.email}
                  copyLabel={dict.contact.copyEmail}
                  copiedLabel={dict.contact.copiedEmail}
                />
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{dict.contact.sendEmail}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* LinkedIn Card */}
        {contact.linkedin && (
          <a
            href={contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-card p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-primary">
                <Linkedin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  {dict.contact.linkedinLabel}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                  {linkedinDisplay}
                </p>
              </div>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </a>
        )}

        {/* GitHub Card */}
        {contact.github && (
          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-card p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink">
                <Github className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                  {dict.contact.githubLabel}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink transition-colors group-hover:text-primary">
                  {contact.github.replace(/^https?:\/\//i, '')}
                </p>
              </div>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </a>
        )}

        {/* LINE Card (แสดงเฉพาะเมื่อมีการตั้งค่า lineId ใน Profile JSON) */}
        {contact.lineId && (
          <div className="flex items-start gap-3.5 rounded-2xl border border-border-subtle bg-surface-card p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emeraldAccent/25 bg-emeraldAccent/10 text-emeraldAccent">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                {dict.contact.lineLabel}
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
                {contact.lineId}
              </p>
            </div>
          </div>
        )}

        {/* Location Card */}
        {contact.location && (
          <div className="flex items-start gap-3.5 rounded-2xl border border-border-subtle bg-surface-card p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-crimsonAccent/20 bg-crimsonAccent/10 text-crimsonAccent">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                {dict.contact.locationLabel}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                {contact.location}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
