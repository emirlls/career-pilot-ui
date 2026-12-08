import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export const StatTile = ({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}) => (
  <div className={cn('rounded-2xl border border-border bg-surface p-4 shadow-card', className)}>
    <div className="flex items-center justify-between gap-2 text-sm text-muted">
      <span className="truncate">{label}</span>
      {icon && <span className="text-subtle [&_svg]:size-4">{icon}</span>}
    </div>
    <div
      className={cn(
        'mt-2 font-display text-3xl leading-none font-semibold tabular',
        tone === 'success' && 'text-success',
        tone === 'warning' && 'text-warning',
        tone === 'danger' && 'text-danger',
      )}
    >
      {value}
    </div>
    {hint && <div className="mt-1.5 text-xs text-muted">{hint}</div>}
  </div>
);
