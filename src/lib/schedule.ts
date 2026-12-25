import { isDate, localDateString } from './datetime';
import { Item } from './types';

export type Bucket = 'active' | 'pending' | 'completed';

/**
 * Which Schedule tab an item belongs to. Items without a date are not part of the schedule.
 * Active: started (due today, a trip in progress, or overdue). Pending: still ahead. Completed: swiped done.
 */
export function bucketOf(item: Item, today = localDateString()): Bucket | null {
  if (!item.dueDate || !isDate(item.dueDate)) return null;
  if (item.completed) return 'completed';
  return item.dueDate <= today ? 'active' : 'pending';
}

export const byDue = (a: Item, b: Item) =>
  `${a.dueDate} ${a.dueTime ?? '09:00'}`.localeCompare(`${b.dueDate} ${b.dueTime ?? '09:00'}`);

const parse = (d: string) => { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day); };

/** Monday to Sunday of the week that contains `date`. */
export function weekOf(date = new Date()): { date: string; wd: Date }[] {
  const base = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    return { date: localDateString(d), wd: d };
  });
}

/** ISO week number (week 1 holds the first Thursday of the year). */
export function isoWeek(date = new Date()): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - y0.getTime()) / 86_400_000 + 1) / 7);
}

const loc = (lang: string) => (lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-US');

/** "THU, JUN 18" */
export function dayPill(date: string, lang: string): string {
  try {
    return parse(date).toLocaleDateString(loc(lang), { weekday: 'short', month: 'short', day: 'numeric' })
      .replace(/,/g, ', ').replace(/\s+/g, ' ').toUpperCase();
  } catch { return date; }
}

export function shortDay(date: string, lang: string): string {
  try { return parse(date).toLocaleDateString(loc(lang), { month: 'short', day: 'numeric' }); } catch { return date; }
}

/** "June 15–21, 2026" */
export function weekRange(days: { date: string; wd: Date }[], lang: string): string {
  const a = days[0].wd, b = days[6].wd;
  try {
    const m1 = a.toLocaleDateString(loc(lang), { month: 'long' });
    const m2 = b.toLocaleDateString(loc(lang), { month: 'long' });
    const y = b.getFullYear();
    return m1 === m2 ? `${m1} ${a.getDate()}–${b.getDate()}, ${y}` : `${m1} ${a.getDate()} – ${m2} ${b.getDate()}, ${y}`;
  } catch { return `${days[0].date} – ${days[6].date}`; }
}

export const weekdayShort = (d: Date, lang: string) => {
  try { return d.toLocaleDateString(loc(lang), { weekday: 'short' }); } catch { return ''; }
};
