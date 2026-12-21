'use client';

import { Download, Printer } from 'lucide-react';

interface ResumeActionsProps {
  printLabel: string;
  downloadLabel: string;
  resumePdfUrl?: string;
}

// ดึงชื่อไฟล์จาก URL เพื่อกำหนดให้แอตทริบิวต์ download บันทึกไฟล์ชื่อที่ถูกต้อง
function getDownloadFileName(url: string): string {
  const cleanUrl = url.split(/[?#]/)[0] ?? url;
  const parts = cleanUrl.split('/');
  return parts[parts.length - 1] || 'resume.pdf';
}

// ปุ่มสำหรับดาวน์โหลดไฟล์ Resume PDF ตามภาษาที่ใช้งานอยู่ และปุ่มสั่งพิมพ์หน้า Web Resume
export function ResumeActions({
  printLabel,
  downloadLabel,
  resumePdfUrl,
}: ResumeActionsProps) {
  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      {resumePdfUrl && (
        <a
          href={resumePdfUrl}
          download={getDownloadFileName(resumePdfUrl)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloadLabel}</span>
        </a>
      )}

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        <span>{printLabel}</span>
      </button>
    </div>
  );
}
