'use client';

import { Download, Printer } from 'lucide-react';

interface ResumeActionsProps {
  printLabel: string;
  downloadLabel: string;
  resumePdfUrl?: string;
}

// ปุ่มสำหรับพิมพ์ / บันทึกหน้า Web Resume เป็น PDF และปุ่มดาวน์โหลดไฟล์ PDF (หากตั้งค่าไว้)
export function ResumeActions({
  printLabel,
  downloadLabel,
  resumePdfUrl,
}: ResumeActionsProps) {
  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        <span>{printLabel}</span>
      </button>

      {resumePdfUrl && (
        <a
          href={resumePdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloadLabel}</span>
        </a>
      )}
    </div>
  );
}
