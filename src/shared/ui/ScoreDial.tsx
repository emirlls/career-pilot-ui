import { cn } from '@/shared/lib/cn';

const sizes = { sm: 44, md: 72, lg: 112 } as const;

/**
 * A 0–100 score as an arc. The score is decision support, not a verdict, so the dial stays in the brand colour
 * rather than traffic-light colours; a missing score shows a dash.
 */
export function ScoreDial({
  score,
  size = 'md',
  label,
  className,
}: {
  score: number | null | undefined;
  size?: keyof typeof sizes;
  label?: string;
  className?: string;
}) {
  const px = sizes[size];
  const stroke = size === 'sm' ? 4 : size === 'md' ? 6 : 8;
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = score == null ? 0 : Math.max(0, Math.min(100, score));

  return (
    <div
      className={cn('relative inline-grid shrink-0 place-items-center', className)}
      style={{ width: px, height: px }}
    >
      <svg width={px} height={px} className="-rotate-90" aria-hidden="true">
        <circle
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth={stroke}
        />
        <circle
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span
        className={cn(
          'absolute font-display font-semibold tabular',
          size === 'sm' ? 'text-sm' : size === 'md' ? 'text-xl' : 'text-3xl',
        )}
        role="img"
        aria-label={label ?? (score == null ? '–' : String(Math.round(value)))}
      >
        {score == null ? '–' : Math.round(value)}
      </span>
    </div>
  );
}
