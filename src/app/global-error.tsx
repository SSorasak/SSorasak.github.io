'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Global Error Boundary ชั้นนอกสุด (ครอบ RootLayout) พร้อมสไตล์สำรองที่ทำงานได้แม้โหลด CSS หลักไม่สำเร็จ
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
          <div className="w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-sm sm:p-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#DC2626]">
              Application Error
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Something went wrong / เกิดข้อผิดพลาดของระบบ
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              A critical error occurred. Please reload the page or go back to the home page.
              <br />
              เกิดข้อผิดพลาดร้ายแรง กรุณากดโหลดหน้าใหม่หรือกลับไปหน้าแรก
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF]"
              >
                Reload / โหลดใหม่
              </button>
              <a
                href="/en/"
                className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:border-[#1D4ED8]"
              >
                Home (EN)
              </a>
              <a
                href="/th/"
                className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:border-[#1D4ED8]"
              >
                หน้าแรก (TH)
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
