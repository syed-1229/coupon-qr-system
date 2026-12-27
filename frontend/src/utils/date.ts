import { format } from 'date-fns';

/**
 * Safely format a date value. Returns "—" for null, undefined, empty, or invalid dates.
 */
export function formatDate(
  value: string | Date | null | undefined,
  fmt: string
): string {
  if (value == null || value === '') return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return format(d, fmt);
}
