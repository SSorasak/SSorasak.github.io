import Link from 'next/link';
import { Github, Linkedin, Mail } from 'lucide-react';
import type { ContactInfo } from '@/lib/content';
import type { Dictionary, Locale } from '@/lib/i18n';

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
  name: string;
  contact: ContactInfo;
}

// ส่วนท้ายของเว็บไซต์ แสดงลิงก์นำทาง ช่องทางติดต่อหลัก และลิขสิทธิ์
export function Footer({ locale, dict, name, contact }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print mt-20 border-t border-border-subtle bg-surface-card/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href={`/${locale}/`}
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-ink"
            >
              <img
                src="/images/logo.png"
                alt="Sorasak logo"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-border-subtle"
              />
              <span className="flex items-center">
                <span>Sorasak</span>
                <span className="text-crimsonAccent" aria-hidden="true">
                  .
                </span>
              </span>
            </Link>
            <p className="mt-1 text-xs text-ink-muted">{dict.footer.builtWith}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-ink-muted">
            <Link
              href={`/${locale}/about/`}
              className="transition-colors hover:text-ink"
            >
              {dict.nav.about}
            </Link>
            <Link
              href={`/${locale}/projects/`}
              className="transition-colors hover:text-ink"
            >
              {dict.nav.projects}
            </Link>
            <Link
              href={`/${locale}/blog/`}
              className="transition-colors hover:text-ink"
            >
              {dict.nav.blog}
            </Link>
            <Link
              href={`/${locale}/contact/`}
              className="transition-colors hover:text-ink"
            >
              {dict.nav.contact}
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                aria-label={dict.contact.emailLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {contact.linkedin && (
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.contact.linkedinLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {contact.github && (
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.contact.githubLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 border-t border-border-subtle pt-6 text-xs text-ink-muted">
          © {currentYear} {name}. {dict.footer.rights}
        </div>
      </div>
    </footer>
  );
}
