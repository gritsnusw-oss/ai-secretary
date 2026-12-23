import { Item } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function localDateString(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function localTimeString(d = new Date()): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** A real calendar date: rejects shapes like 2026-02-30 that Date would roll over to March. */
export function isDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}
export const isTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** Time of day used for a date-only item (no time given). */
export const DEFAULT_TIME = '09:00';

/** The moment an item is due, in the phone's local time zone. Null when it has no valid date. */
export function dueAt(item: Pick<Item, 'dueDate' | 'dueTime'>): Date | null {
  if (!item.dueDate || !isDate(item.dueDate)) return null;
  const [y, m, d] = item.dueDate.split('-').map(Number);
  const [hh, mm] = (item.dueTime && isTime(item.dueTime) ? item.dueTime : DEFAULT_TIME).split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0);
}

/** Upcoming items (due now or later), soonest first. Items due within the last hour still show. */
export function upcoming(items: Item[], now = Date.now()): Item[] {
  return items
    .filter((i) => {
      const t = dueAt(i);
      if (!t) return false;
      if (i.dueEndDate && isDate(i.dueEndDate)) {
        const [y, m, d] = i.dueEndDate.split('-').map(Number);
        if (new Date(y, m - 1, d, 23, 59).getTime() >= now) return true; // trip still running
      }
      return t.getTime() >= now - 3600_000;
    })
    .sort((a, b) => dueAt(a)!.getTime() - dueAt(b)!.getTime());
}
