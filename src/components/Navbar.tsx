'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import type { Dictionary, Locale } from '@/lib/i18n';
import { ThemeToggle } from './ThemeToggle';
import {
  LanguageSwitcher,
  type AvailableTranslations,
} from './LanguageSwitcher';

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  availableTranslations: AvailableTranslations;
}

// แถบนำทางหลัก (Sticky Header) รองรับทั้ง Desktop และ Mobile พร้อมปุ่มสลับภาษาและโหมดสี
export function Navbar({ locale, dict, availableTranslations }: NavbarProps) {
  const pathname = usePathname() || `/${locale}/`;
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: `/${locale}/`, label: dict.nav.home, exact: true },
    { href: `/${locale}/about/`, label: dict.nav.about, exact: false },
    { href: `/${locale}/projects/`, label: dict.nav.projects, exact: false },
    { href: `/${locale}/blog/`, label: dict.nav.blog, exact: false },
    { href: `/${locale}/contact/`, label: dict.nav.contact, exact: false },
  ];

  const isActive = (href: string, exact: boolean) => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const cleanHref = href.replace(/\/+$/, '') || '/';
    if (exact) return cleanPath === cleanHref;
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border-subtle bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* โลโก้และชื่อพร้อมจุดสีแดงนำโชค */}
        <Link
          href={`/${locale}/`}
          className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink transition-opacity hover:opacity-90"
        >
          <img
            src="/images/logo.png"
            alt="Sorasak logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-border-subtle"
          />
          <span className="flex items-center">
            <span>Sorasak</span>
            <span className="text-crimsonAccent" aria-hidden="true">
              .
            </span>
          </span>
        </Link>

        {/* เมนูหลักบน Desktop */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-ink-muted hover:bg-surface-card hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* ปุ่มสลับภาษา + โหมดสี + ปุ่มเมนูมือถือ */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher
            locale={locale}
            label={dict.nav.switchLanguage}
            availableTranslations={availableTranslations}
          />
          <ThemeToggle label={dict.nav.toggleTheme} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-card text-ink-muted transition-colors hover:text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* เมนูสำหรับหน้าจอมือถือ */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-border-subtle bg-surface-card px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-ink-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
