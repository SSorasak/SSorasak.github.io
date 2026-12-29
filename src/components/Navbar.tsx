'use client';

import { useEffect, useRef, useState } from 'react';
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
  /** รับเฉพาะส่วน nav เพื่อลดขนาด RSC payload ที่ส่งเข้า Client Component */
  navLabels: Dictionary['nav'];
  availableTranslations: AvailableTranslations;
}

// แถบนำทางหลัก (Sticky Header) รองรับทั้ง Desktop และ Mobile พร้อมปุ่มสลับภาษา โหมดสี และการปิดเมนูด้วย Escape / คลิกนอกพื้นที่
export function Navbar({
  locale,
  navLabels,
  availableTranslations,
}: NavbarProps) {
  const pathname = usePathname() || `/${locale}/`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const isThai = locale === 'th';

  // ปิดเมนูมือถือเมื่อกดปุ่ม Escape หรือคลิกนอกพื้นที่ Header
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileOpen]);

  const navItems = [
    { href: `/${locale}/`, label: navLabels.home, exact: true },
    { href: `/${locale}/about/`, label: navLabels.about, exact: false },
    { href: `/${locale}/projects/`, label: navLabels.projects, exact: false },
    { href: `/${locale}/blog/`, label: navLabels.blog, exact: false },
    { href: `/${locale}/contact/`, label: navLabels.contact, exact: false },
  ];

  const isActive = (href: string, exact: boolean) => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const cleanHref = href.replace(/\/+$/, '') || '/';
    if (exact) return cleanPath === cleanHref;
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
  };

  return (
    <header
      ref={headerRef}
      className="no-print sticky top-0 z-40 border-b border-border-subtle bg-surface/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* โลโก้และชื่อพร้อมจุดสีแดงนำโชค */}
        <Link
          href={`/${locale}/`}
          className="group flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-ink transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src="/images/logo.png"
            alt=""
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
        <nav aria-label={isThai ? 'เมนูนำทางหลัก' : 'Primary navigation'} className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
            label={navLabels.switchLanguage}
            availableTranslations={availableTranslations}
          />
          <ThemeToggle label={navLabels.toggleTheme} />

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileOpen ? navLabels.closeMenu : navLabels.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-card text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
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
      <nav
        id="mobile-navigation-menu"
        aria-label={isThai ? 'เมนูนำทางบนมือถือ' : 'Mobile navigation'}
        hidden={!mobileOpen}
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
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
    </header>
  );
}
