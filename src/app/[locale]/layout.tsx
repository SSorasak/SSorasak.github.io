import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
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
      <Navbar
        locale={locale}
        dict={dict}
        availableTranslations={availableTranslations}
      />
      <main className="flex-1">{children}</main>
      <Footer
        locale={locale}
        dict={dict}
        name={profile.name}
        contact={profile.contact}
      />
    </div>
  );
}
