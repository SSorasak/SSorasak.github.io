'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Error Boundary ระดับแอปสำหรับดักจับข้อผิดพลาดขณะทำงานบนฝั่ง Client และให้ผู้ใช้กดลองใหม่ได้
export default function AppError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('[AppError]', error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-surface px-4 py-16 text-center">
      <div className="w-full max-w-lg rounded-3xl border border-border-subtle bg-surface-card p-8 shadow-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-crimsonAccent/25 bg-crimsonAccent/10 text-crimsonAccent">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-crimsonAccent">
          Unexpected Error
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
          Something went wrong / เกิดข้อผิดพลาด
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          An unexpected error occurred while rendering this page. You can try again or return to the home page.
          <br />
          เกิดข้อผิดพลาดระหว่างแสดงผลหน้านี้ กรุณากดลองใหม่อีกครั้งหรือกลับไปหน้าแรก
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Try again / ลองใหม่</span>
          </button>
          <Link
            href="/en/"
            className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
          >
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
