'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Languages } from 'lucide-react';
import {
  getAlternateLocale,
  getSafeSwitchPath,
  type Locale,
} from '@/lib/i18n';

export interface AvailableTranslations {
  projects: string[];
  blog: string[];
}

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
  availableTranslations: AvailableTranslations;
}

// ปุ่มสลับภาษา TH / EN อย่างปลอดภัย: ตรวจสอบว่ามีบทความหรือโปรเจกต์แปลในภาษาปลายทางหรือไม่ก่อนนำทาง
export function LanguageSwitcher({
  locale,
  label,
  availableTranslations,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}/`;
  const router = useRouter();
  const targetLocale = getAlternateLocale(locale);

  const handleSwitch = () => {
    // ตรวจสอบว่าอยู่ในหน้า detail ของ blog หรือ projects หรือไม่
    const normalized = pathname.replace(/\/+$/, '');
    const segments = normalized.split('/').filter(Boolean);
    let translationExists = true;

    if (segments.length >= 3) {
      const section = segments[1];
      const slug = segments[2];
      if (section === 'projects') {
        translationExists = availableTranslations.projects.includes(slug);
      } else if (section === 'blog') {
        translationExists = availableTranslations.blog.includes(slug);
      }
    }

    // บันทึกภาษาที่ผู้ใช้เลือกไว้ใน localStorage สำหรับการ redirect จากหน้าแรก (/)
    try {
      window.localStorage.setItem('preferred-locale', targetLocale);
    } catch {
      // ข้ามหากเบราว์เซอร์ปิดกั้น localStorage
    }

    const nextPath = getSafeSwitchPath(pathname, targetLocale, translationExists);
    router.push(nextPath);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={label}
      title={label}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-2.5 font-mono text-xs font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{targetLocale.toUpperCase()}</span>
    </button>
  );
}
