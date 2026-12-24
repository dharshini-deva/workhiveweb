import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/format';

export function Card({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'amber';

const badgeStyles: Record<BadgeVariant, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200/80',
  danger: 'bg-red-50 text-red-700 ring-red-200/80',
  info: 'bg-sky-50 text-sky-700 ring-sky-200/80',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  amber: 'bg-[#FFF8E6] text-[#855B00] ring-[#FDB913]/40',
};

export function Badge({
  children,
  variant = 'neutral',
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  accent = 'amber',
  onClick,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  accent?: 'amber' | 'slate' | 'emerald' | 'sky' | 'rose';
  onClick?: () => void;
}) {
  const accentMap = {
    amber: 'bg-[#FFF8E6] text-[#B47C00]',
    slate: 'bg-slate-100 text-slate-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    sky: 'bg-sky-50 text-sky-700',
    rose: 'bg-rose-50 text-rose-700',
  };

  return (
    <Card
      onClick={onClick}
      className={cn(
        'flex items-start justify-between gap-4 transition-all duration-150',
        onClick && 'cursor-pointer hover:border-[#FDB913]/60 hover:shadow-md hover:shadow-slate-900/5'
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', accentMap[accent])}>
        {icon}
      </div>
    </Card>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
