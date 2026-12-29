import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LocaleLangSync } from '@/components/LocaleLangSync';
import {
  getAllBlogSlugs,
  getAllProjectSlugs,
  getProfile,
} from '@/lib/content';
import {
  getAlternateLocale,
  getDictionary,
  isValidLocale,
  LOCALES,
} from '@/lib/i18n';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

// Layout หลักของแต่ละภาษา (EN / TH) ประกอบด้วย Navbar, เนื้อหาหลัก และ Footer
export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const altLocale = getAlternateLocale(locale);

  // เตรียมรายการ slug ที่มีอยู่ในภาษาปลายทาง เพื่อให้ LanguageSwitcher สลับภาษาได้อย่างปลอดภัยไม่เจอ 404
  const availableTranslations = {
    projects: getAllProjectSlugs(altLocale),
    blog: getAllBlogSlugs(altLocale),
  };

  return (
    <div lang={locale} className="flex min-h-screen flex-col">
      {/* ซิงก์ค่า lang บนแท็ก html ให้ตรงกับภาษาปัจจุบันทันทีทั้งตอนโหลดครั้งแรกและตอนสลับภาษา */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(locale)};`,
        }}
      />
      <LocaleLangSync locale={locale} />

      {/* ลิงก์ข้ามไปยังเนื้อหาหลักสำหรับผู้ใช้คีย์บอร์ดและ Screen Reader */}
      <a
        href="#main-content"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm font-medium focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {dict.nav.skipToContent}
      </a>

      <Navbar
        locale={locale}
        navLabels={dict.nav}
        availableTranslations={availableTranslations}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-20 focus:outline-none">
        {children}
      </main>
      <Footer
        locale={locale}
        dict={dict}
        name={profile.name}
        contact={profile.contact}
      />
    </div>
  );
}
