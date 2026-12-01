import { BarChart3, ExternalLink } from 'lucide-react';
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

// คอมโพเนนต์สำหรับฝัง Interactive Dashboard (Power BI / Looker Studio / Tableau) แบบ Responsive 16:9 พร้อม Lazy Loading
export function DashboardEmbed({
  url,
  title,
  provider = 'powerbi',
  sectionLabel,
  fullscreenLabel,
}: DashboardEmbedProps) {
  if (!url) return null;

  const providerName =
    PROVIDER_LABELS[provider || 'other'] ?? PROVIDER_LABELS.other;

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
        <iframe
          src={url}
          title={title}
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </section>
  );
}
