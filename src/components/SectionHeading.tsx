import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  accent?: 'crimson' | 'primary' | 'emerald';
  /** เลือกระดับแท็กหัวข้อ (h1 สำหรับหัวข้อหลักของหน้า, h2 สำหรับหัวข้อย่อยในหน้า) */
  as?: 'h1' | 'h2';
}

// หัวข้อของแต่ละ Section สไตล์ Editorial พร้อมแถบสีเน้นขนาดเล็ก (ค่าเริ่มต้นใช้สีแดงนำโชคอย่างประณีต)
export function SectionHeading({
  title,
  subtitle,
  actionLabel,
  actionHref,
  accent = 'crimson',
  as = 'h2',
}: SectionHeadingProps) {
  const HeadingTag = as;
  const accentColor =
    accent === 'primary'
      ? 'bg-primary'
      : accent === 'emerald'
        ? 'bg-emeraldAccent'
        : 'bg-crimsonAccent';

  const headingClasses =
    as === 'h1'
      ? 'text-3xl font-bold tracking-tight text-ink sm:text-4xl'
      : 'text-2xl font-bold tracking-tight text-ink sm:text-3xl';

  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-block h-1 w-6 rounded-full ${accentColor}`}
            aria-hidden="true"
          />
          <HeadingTag className={headingClasses}>{title}</HeadingTag>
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
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
