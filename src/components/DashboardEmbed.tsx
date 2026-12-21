'use client';

import { useState } from 'react';
import { AlertTriangle, BarChart3, ExternalLink, Loader2 } from 'lucide-react';
import type { EmbedProvider } from '@/lib/content';

interface DashboardEmbedProps {
  url: string;
  title: string;
  provider?: EmbedProvider;
  sectionLabel: string;
  fullscreenLabel: string;
}

const PROVIDER_LABELS: Record<string, string> = {
  powerbi: 'Power BI',
  looker: 'Looker Studio',
  tableau: 'Tableau',
  other: 'Interactive BI',
};

// รายชื่อโดเมนที่อนุญาตให้ฝังใน iframe เพื่อความปลอดภัย (ป้องกัน Open Redirect / XSS / Untrusted Embed)
const ALLOWED_EMBED_HOSTS: readonly string[] = [
  'app.powerbi.com',
  'lookerstudio.google.com',
  'datastudio.google.com',
  'public.tableau.com',
  'ssorasak.github.io',
];

/**
 * ตรวจสอบความถูกต้องของ URL ที่จะนำมาฝังใน iframe:
 * ต้องเป็นโปรโตคอล https: เท่านั้น และ hostname อยู่ใน allowlist (หรือเป็นซับโดเมนที่ได้รับอนุญาต)
 */
export function isSafeEmbedUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_EMBED_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

// คอมโพเนนต์สำหรับฝัง Interactive Dashboard (Power BI / Looker Studio / Tableau) แบบ Responsive 16:9
// มีการตรวจสอบโดเมน allowlist, กำหนด iframe sandbox และแสดงสถานะ loading / fallback
export function DashboardEmbed({
  url,
  title,
  provider = 'powerbi',
  sectionLabel,
  fullscreenLabel,
}: DashboardEmbedProps) {
  const [loaded, setLoaded] = useState(false);

  if (!url) return null;

  const providerName =
    PROVIDER_LABELS[provider || 'other'] ?? PROVIDER_LABELS.other;
  const isValid = isSafeEmbedUrl(url);

  if (!isValid) {
    return (
      <section className="my-10 overflow-hidden rounded-2xl border border-border-subtle bg-surface-card p-6">
        <div className="flex items-start gap-3 text-sm text-ink-muted">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-crimsonAccent"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-ink">{sectionLabel}</p>
            <p className="mt-1 text-xs leading-relaxed">
              ไม่สามารถฝังแดชบอร์ดจาก URL นี้ได้เนื่องจากไม่ผ่านการตรวจสอบโดเมนที่อนุญาต (HTTPS allowlist)
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="my-10 overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-4 w-4 text-emeraldAccent" aria-hidden="true" />
          <span className="text-sm font-semibold text-ink">{sectionLabel}</span>
          <span className="rounded-md border border-emeraldAccent/25 bg-emeraldAccent/10 px-2 py-0.5 font-mono text-xs text-emeraldAccent">
            {providerName}
          </span>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary-hover"
        >
          <span>{fullscreenLabel}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="relative aspect-video w-full bg-surface">
        {!loaded && (
          <div
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface text-xs text-ink-muted"
          >
            <Loader2
              className="h-5 w-5 animate-spin text-primary"
              aria-hidden="true"
            />
            <span>Loading {providerName}...</span>
          </div>
        )}
        <iframe
          src={url}
          title={title}
          loading="lazy"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </section>
  );
}
