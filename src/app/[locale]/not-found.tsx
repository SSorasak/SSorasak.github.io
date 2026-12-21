import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

// หน้า 404 ภายในเส้นทาง /[locale] แสดงข้อความทั้งสองภาษาและพาผู้ใช้กลับหน้าหลักหรือหน้าผลงานได้ทันที
export default function LocaleNotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-3xl border border-border-subtle bg-surface-card p-8 shadow-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-crimsonAccent/25 bg-crimsonAccent/10 text-crimsonAccent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-crimsonAccent">
          404 · Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Page not found / ไม่พบหน้านี้
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          The requested article, case study, or page could not be found.
          <br />
          ไม่พบบทความ กรณีศึกษา หรือหน้าที่คุณกำลังค้นหา
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/en/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home (EN)</span>
          </Link>
          <Link
            href="/th/"
            className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
          >
            <span>หน้าแรก (TH)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
