import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  accent?: 'crimson' | 'primary' | 'emerald';
}

// หัวข้อของแต่ละ Section สไตล์ Editorial พร้อมแถบสีเน้นขนาดเล็ก (ค่าเริ่มต้นใช้สีแดงนำโชคอย่างประณีต)
export function SectionHeading({
  title,
  subtitle,
  actionLabel,
  actionHref,
  accent = 'crimson',
}: SectionHeadingProps) {
  const accentColor =
    accent === 'primary'
      ? 'bg-primary'
      : accent === 'emerald'
        ? 'bg-emeraldAccent'
        : 'bg-crimsonAccent';

  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-1 w-6 rounded-full ${accentColor}`}
            aria-hidden="true"
          />
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          <span>{actionLabel}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
