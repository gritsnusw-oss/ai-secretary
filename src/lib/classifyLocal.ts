import { Category } from './types';

/** Filing without AI: counts keyword hits per built-in category (Thai and English). */
const RULES: Record<string, { th: string[]; en: string[] }> = {
  health: {
    th: ['หมอ', 'โรงพยาบาล', 'คลินิก', 'ฟัน', 'ทันตแพทย์', 'กินยา', 'รับยา', 'ซื้อยา', 'ใบสั่งยา', 'ตรวจสุขภาพ', 'วัคซีน', 'ออกกำลังกาย', 'ฟิตเนส', 'ประกันสุขภาพ', 'เจาะเลือด', 'ผ่าตัด'],
    en: ['doctor', 'dentist', 'clinic', 'hospital', 'medicine', 'prescription', 'check-up', 'checkup', 'vaccine', 'gym', 'fitness', 'workout', 'surgery', 'therapy'],
  },
  job: {
    th: ['ประชุม', 'ลูกค้า', 'ทำงาน', 'ส่งงาน', 'โปรเจกต์', 'โปรเจค', 'ออฟฟิศ', 'หัวหน้า', 'เจ้านาย', 'เดดไลน์', 'รายงาน', 'พรีเซนต์', 'นำเสนอ', 'สัมภาษณ์งาน', 'เพื่อนร่วมงาน', 'สัญญาจ้าง'],
    en: ['meeting', 'client', 'project', 'boss', 'deadline', 'report', 'presentation', 'office', 'colleague', 'interview', 'sprint', 'proposal'],
  },
  money: {
    th: ['บิล', 'ค่าไฟ', 'ค่าน้ำ', 'ค่าเช่า', 'ค่าโทรศัพท์', 'ค่าอินเทอร์เน็ต', 'ธนาคาร', 'ภาษี', 'ใบเสร็จ', 'โอนเงิน', 'เงินเดือน', 'ผ่อน', 'หนี้', 'ลงทุน', 'หุ้น', 'บัตรเครดิต', 'งบประมาณ', 'บาท', '฿'],
    en: ['bill', 'invoice', 'tax', 'salary', 'bank', 'receipt', 'rent', 'payment', 'loan', 'invest', 'budget', 'credit card', 'refund', '$'],
  },
  family: {
    th: ['แม่', 'พ่อ', 'ลูก', 'ครอบครัว', 'ภรรยา', 'สามี', 'ปู่', 'ย่า', 'ยาย', 'โรงเรียน', 'ผู้ปกครอง', 'ญาติ', 'น้องสาว', 'น้องชาย', 'พี่สาว', 'พี่ชาย'],
    en: ['mom', 'mother', 'dad', 'father', 'kids', 'child', 'wife', 'husband', 'family', 'school', 'parents', 'grandma', 'grandpa', 'sister', 'brother'],
  },
  ideas: {
    th: ['ไอเดีย', 'ความคิด', 'สตาร์ทอัพ', 'อยากทำ', 'แรงบันดาลใจ', 'คอนเซ็ปต์'],
    en: ['idea', 'startup', 'brainstorm', 'what if', 'concept', 'inspiration'],
  },
  documents: {
    th: ['พาสปอร์ต', 'หนังสือเดินทาง', 'วีซ่า', 'สัญญา', 'ใบรับรอง', 'บัตรประชาชน', 'ใบขับขี่', 'ทะเบียน', 'โฉนด', 'รับประกัน', 'กรมธรรม์'],
    en: ['passport', 'visa', 'contract', 'certificate', 'license', 'licence', 'warranty', 'insurance', 'id card', 'deed'],
  },
  personal: {
    th: ['ท่องเที่ยว', 'เที่ยว', 'ทริป', 'โรงแรม', 'ตั๋วเครื่องบิน', 'เที่ยวบิน', 'ช้อปปิ้ง', 'หนัง', 'ร้านอาหาร', 'เพื่อน', 'วันเกิด', 'คอนเสิร์ต', 'งานอดิเรก'],
    en: ['trip', 'travel', 'flight', 'hotel', 'vacation', 'holiday', 'shopping', 'movie', 'restaurant', 'friend', 'birthday', 'concert', 'hobby'],
  },
};

export interface LocalGuess { category: string; confidence: number }

function hits(text: string, words: { th: string[]; en: string[] }): number {
  let n = 0;
  for (const w of words.th) if (text.includes(w)) n++;
  for (const w of words.en) {
    if (!/^[a-z]/.test(w)) { if (text.includes(w)) n++; continue; }
    if (new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text)) n++;
  }
  return n;
}

/**
 * Best category for a note, or null when unsure (the note then waits in the Inbox).
 * A multi-day date range with no other clue is treated as a trip.
 */
export function classifyLocal(text: string, custom: Category[], multiDay: boolean): LocalGuess | null {
  const s = text.toLowerCase();
  const scores: Record<string, number> = {};
  for (const [id, words] of Object.entries(RULES)) {
    // "ลูกค้า" (client) contains "ลูก" (child): do not count it for family.
    scores[id] = hits(id === 'family' ? s.replace(/ลูกค้า/g, ' ') : s, words);
  }
  // A custom category is chosen when its name appears in the note.
  for (const c of custom) if (c.name && s.includes(c.name.trim().toLowerCase())) scores[c.id] = 2;

  const ranked = Object.entries(scores).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (ranked.length === 0) return multiDay ? { category: 'personal', confidence: 0.65 } : null;
  if (ranked.length > 1 && ranked[0][1] === ranked[1][1]) return null;
  return { category: ranked[0][0], confidence: ranked[0][1] >= 2 ? 0.9 : 0.75 };
}

/** A short title from the first line of a note. */
export function titleFrom(text: string): string {
  const line = text.trim().split(/\r?\n/)[0].trim();
  return line.length > 60 ? `${line.slice(0, 60).trim()}…` : line;
}
