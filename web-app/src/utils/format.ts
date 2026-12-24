const MEDIA_BASE_URL = (import.meta.env.VITE_MEDIA_BASE_URL || '/uploads').replace(/\/$/, '');
const BACKEND_ORIGIN = (import.meta.env.VITE_BACKEND_ORIGIN || '').replace(/\/$/, '');

/**
 * Normalizes upload paths returned by the PHP backend.
 * Also rewrites the legacy hardcoded `http://localhost/myworkhive/` prefix returned by get_notifications.php.
 */
export function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;

  // Rewrite legacy hardcoded path from get_notifications.php
  const legacyPrefix = /^https?:\/\/localhost\/myworkhive\//i;
  let normalized = trimmed.replace(legacyPrefix, '');

  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }

  normalized = normalized.replace(/^\//, '');
  if (normalized.startsWith('uploads/')) {
    if (MEDIA_BASE_URL.endsWith('/uploads')) {
      return `${MEDIA_BASE_URL}/${normalized.slice('uploads/'.length)}`;
    }
    return `${MEDIA_BASE_URL}/${normalized}`;
  }

  if (BACKEND_ORIGIN && !MEDIA_BASE_URL.startsWith('/')) {
    return `${BACKEND_ORIGIN}/${normalized}`;
  }
  return `/${normalized}`;
}

export function isValidEmail(email: string): boolean {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,64}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone.trim());
}

export function getInitials(name?: string | null): string {
  if (!name) return 'WH';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr || dateStr === '—' || dateStr === '0000-00-00') return '—';
  const normalized = dateStr.includes(' ') ? dateStr.replace(' ', 'T') : dateStr;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const normalized = dateStr.includes(' ') ? dateStr.replace(' ', 'T') : dateStr;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTime(timeStr?: string | null): string {
  if (!timeStr) return '—';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDaysDuration(start: string, end: string): string {
  if (!start || !end) return '';
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return '';
  const days = Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function formatCurrency(val?: string | number | null): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = Number(String(val).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(num)) return String(val);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getStatusVariant(
  status?: string | null
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  const s = (status || '').toLowerCase().trim();
  if (['approved', 'completed', 'active', 'accepted'].includes(s)) return 'success';
  if (['pending', 'in progress', 'review'].includes(s)) return 'warning';
  if (['rejected', 'inactive', 'cancelled', 'overdue', 'on hold'].includes(s)) return 'danger';
  if (['started', 'open'].includes(s)) return 'info';
  return 'neutral';
}

export function getProjectProgress(status?: string | null): number {
  const s = (status || '').toLowerCase().trim();
  if (s === 'completed') return 100;
  if (s === 'in progress') return 60;
  if (s === 'review') return 85;
  if (s === 'active') return 35;
  return 15;
}

export function getDayLabel(dayId?: number | string | null): string | null {
  const map: Record<number, string> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
    7: 'Sun',
  };
  const n = Number(dayId);
  return map[n] || null;
}

export function roleHomePath(role: string): string {
  switch (role.toLowerCase()) {
    case 'admin':
      return '/admin';
    case 'director':
      return '/director';
    case 'manager':
      return '/manager';
    case 'hr':
      return '/hr';
    case 'employee':
      return '/employee';
    default:
      return '/login';
  }
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
