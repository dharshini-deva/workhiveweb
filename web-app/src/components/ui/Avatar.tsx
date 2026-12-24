import { useState } from 'react';
import { cn, getInitials, resolveMediaUrl } from '../../utils/format';

export function Avatar({
  src,
  name,
  size = 'md',
  className,
}: {
  src?: string | null;
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);
  const sizeClass = {
    xs: 'h-7 w-7 text-[11px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-20 w-20 text-xl',
  }[size];

  if (resolved && !failed) {
    return (
      <img
        src={resolved}
        alt={name || 'User avatar'}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn(
          'shrink-0 rounded-full object-cover ring-1 ring-slate-200/80',
          sizeClass,
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name || 'User avatar'}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-[#FFF3CD] font-semibold text-[#855B00] ring-1 ring-[#FDB913]/30',
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
