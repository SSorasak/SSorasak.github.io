import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

// หน้า 404 ระดับ Root (รองรับทั้งภาษาอังกฤษและภาษาไทย พร้อมลิงก์กลับหน้าหลักของทั้งสองภาษา)
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-16 text-center">
      <div className="w-full max-w-lg rounded-3xl border border-border-subtle bg-surface-card p-8 shadow-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-crimsonAccent/25 bg-crimsonAccent/10 text-crimsonAccent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-crimsonAccent">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Page not found / ไม่พบหน้าที่คุณต้องการ
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          The page you are looking for may have been moved, renamed, or does not exist.
          <br />
          ลิงก์นี้อาจถูกย้าย เปลี่ยนชื่อ หรือไม่มีอยู่ในระบบแล้ว
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/en/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home (EN)</span>
          </Link>
          <Link
            href="/th/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
          >
            <span>กลับหน้าแรก (TH)</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
