import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `${SITE_NAME} — Data Portfolio`,
  description:
    'Choose your preferred language (English or Thai) to explore Sorasak Sai-in Data Analytics, BI, Data Engineering & ML Portfolio.',
  alternates: {
    canonical: `${SITE_URL}/en/`,
    languages: {
      en: `${SITE_URL}/en/`,
      th: `${SITE_URL}/th/`,
      'x-default': `${SITE_URL}/en/`,
    },
  },
  robots: {
    index: false,
    follow: true,
  },
};

// สคริปต์ redirect แบบ Static Export อ่านค่าภาษาจาก localStorage (ค่าเริ่มต้น /en/)
const REDIRECT_SCRIPT = `
(function() {
  try {
    var saved = window.localStorage.getItem('preferred-locale');
    var target = saved === 'th' ? '/th/' : '/en/';
    window.location.replace(target);
  } catch (e) {
    window.location.replace('/en/');
  }
})();
`;

// หน้าแรกสุด (/) สำหรับ Redirect ไปยัง /en/ หรือ /th/ พร้อมลิงก์สำรองสำหรับบอทและผู้ใช้ที่ปิด JavaScript
export default function RootRedirectPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center">
      <script dangerouslySetInnerHTML={{ __html: REDIRECT_SCRIPT }} />

      {/* Fallback สำหรับผู้ใช้ที่ปิด JavaScript (ซ่อนไว้เมื่อ JS ทำงานเพื่อป้องกันการกระพริบของหน้าจอ) */}
      <noscript>
        <meta httpEquiv="refresh" content="0;url=/en/" />
        <div className="max-w-md rounded-2xl border border-border-subtle bg-surface-card p-8 shadow-sm">
          <p className="text-2xl font-bold tracking-tight text-ink">
            Sorasak<span className="text-crimsonAccent">.</span>
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Data Analyst · BI Developer · Data Engineering &amp; ML
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/en/"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Continue in English
            </Link>
            <Link
              href="/th/"
              className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              เข้าสู่เว็บไซต์ภาษาไทย
            </Link>
          </div>
        </div>
      </noscript>
    </main>
  );
}
