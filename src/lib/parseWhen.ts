import { isDate, localDateString } from './datetime';

/** Dates and times found in a note, read on the phone (no AI needed). */
export interface When { dueDate: string | null; dueEndDate: string | null; dueTime: string | null }

const TH_MONTHS: string[][] = [
  ['มกราคม', 'มกรา', 'ม.ค.'], ['กุมภาพันธ์', 'กุมภา', 'ก.พ.'], ['มีนาคม', 'มีนา', 'มี.ค.'],
  ['เมษายน', 'เมษา', 'เม.ย.'], ['พฤษภาคม', 'พฤษภา', 'พ.ค.'], ['มิถุนายน', 'มิถุนา', 'มิ.ย.'],
  ['กรกฎาคม', 'กรกฎา', 'ก.ค.'], ['สิงหาคม', 'สิงหา', 'ส.ค.'], ['กันยายน', 'กันยา', 'ก.ย.'],
  ['ตุลาคม', 'ตุลา', 'ต.ค.'], ['พฤศจิกายน', 'พฤศจิกา', 'พ.ย.'], ['ธันวาคม', 'ธันวา', 'ธ.ค.'],
];
const EN_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const EN_FULL = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const TH_WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pad = (n: number) => String(n).padStart(2, '0');

const monthAlts = [
  ...TH_MONTHS.flat().map(esc),
  ...EN_FULL, ...EN_MONTHS.map((m) => `${m}(?:t|\\.)?`),
].sort((a, b) => b.length - a.length);
const MONTH = `(${monthAlts.join('|')})`;

function monthIndex(token: string): number {
  const s = token.toLowerCase();
  const th = TH_MONTHS.findIndex((a) => a.includes(token));
  if (th >= 0) return th;
  const full = EN_FULL.indexOf(s);
  return full >= 0 ? full : EN_MONTHS.indexOf(s.slice(0, 3));
}

/** "70" and "2570" are Buddhist Era years; "2027" is already Gregorian. */
function toGregorian(y: number): number {
  if (y < 100) return 2500 + y - 543;
  return y > 2400 ? y - 543 : y;
}

const ymd = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

function parseTime(s: string): string | null {
  let m: RegExpMatchArray | null;
  if ((m = s.match(/(?:^|[^\d])(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/))) return `${pad((+m[1] % 12) + (m[3] === 'pm' ? 12 : 0))}:${m[2] ?? '00'}`;
  if ((m = s.match(/(?:^|[^\d])([01]?\d|2[0-3])[:.]([0-5]\d)\s*(?:น\.|น)/))) return `${pad(+m[1])}:${m[2]}`;
  if ((m = s.match(/(?:^|[^\d.])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/))) return `${pad(+m[1])}:${m[2]}`;
  if ((m = s.match(/บ่าย\s*(โมง|สอง|สาม|สี่|\d{1,2})/))) {
    const h = ({ โมง: 13, สอง: 14, สาม: 15, สี่: 16 } as Record<string, number>)[m[1]] ?? (+m[1] % 12) + 12;
    return `${pad(h)}:00`;
  }
  if ((m = s.match(/(\d{1,2})\s*โมง/)) && +m[1] < 24) return `${pad(+m[1])}:00`;
  return null;
}

/** Reads dates, date ranges ("11-16 มกรา 70") and clock times out of free text. Thai and English. */
export function parseWhen(text: string, today = new Date()): When {
  const none: When = { dueDate: null, dueEndDate: null, dueTime: null };
  const s = text.toLowerCase();
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const noYearAfter = '(?:\\s*(\\d{4}|\\d{2})(?![\\d:.]|\\s*(?:น\\.|น\\b|โมง|am|pm)))?';
  const found: { start: string | null; end: string | null } = { start: null, end: null };
  let m: RegExpMatchArray | null;

  const finish = (d1: number, m1: number, d2: number | null, m2: number, yearToken?: string) => {
    let y1: number;
    if (yearToken) y1 = toGregorian(+yearToken);
    else {
      y1 = base.getFullYear();
      if (new Date(y1, m1, d1) < base) y1 += 1;
    }
    const y2 = d2 != null && m2 < m1 ? y1 + 1 : y1;
    found.start = ymd(y1, m1, d1);
    found.end = d2 != null ? ymd(y2, m2, d2) : null;
  };

  // "11-16 มกรา 70", "11 ม.ค. - 16 ม.ค. 2570", "28 ธ.ค. - 3 ม.ค."
  if ((m = s.match(new RegExp(`(\\d{1,2})\\s*${MONTH}?\\s*(?:-|–|—|ถึง|to|until)\\s*(\\d{1,2})\\s*${MONTH}${noYearAfter}`)))) {
    const m2 = monthIndex(m[4]);
    const m1 = m[2] ? monthIndex(m[2]) : m2;
    finish(+m[1], m1, +m[3], m2, m[5]);
  } else if ((m = s.match(new RegExp(`${MONTH}\\s*(\\d{1,2})\\s*(?:-|–|—|to|until)\\s*(\\d{1,2})(?!\\d)`)))) {
    // "Jan 11-16"
    const mi = monthIndex(m[1]);
    finish(+m[2], mi, +m[3], mi);
  } else if ((m = s.match(new RegExp(`(\\d{1,2})\\s*${MONTH}${noYearAfter}`)))) {
    finish(+m[1], monthIndex(m[2]), null, 0, m[3]);
  } else if ((m = s.match(new RegExp(`${MONTH}\\s*(\\d{1,2})(?!\\d|[:.]\\d)`)))) {
    finish(+m[2], monthIndex(m[1]), null, 0);
  } else if (/tomorrow|พรุ่งนี้/.test(s)) {
    found.start = localDateString(addDays(base, 1));
  } else if (/today|วันนี้/.test(s)) {
    found.start = localDateString(base);
  } else if ((m = s.match(new RegExp(`\\b(${WD.join('|')})\\b`)))) {
    found.start = localDateString(addDays(base, (WD.indexOf(m[1]) - base.getDay() + 7) % 7 || 7));
  } else if ((m = s.match(new RegExp(`วัน(${TH_WD.join('|')})`)))) {
    found.start = localDateString(addDays(base, (TH_WD.indexOf(m[1]) - base.getDay() + 7) % 7 || 7));
  }

  const { start, end } = found;
  if (!start || !isDate(start)) return none;
  return { dueDate: start, dueEndDate: end && isDate(end) && end > start ? end : null, dueTime: parseTime(s) };
}
