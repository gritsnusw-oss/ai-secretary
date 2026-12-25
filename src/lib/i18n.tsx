import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lang = 'en' | 'th';

const en = {
  appName: 'Mr. Secretary',
  email: 'Email', password: 'Password', signIn: 'Sign in', signUp: 'Create account',
  haveAccount: 'Already have an account? Sign in', noAccount: 'New here? Create an account',
  heroTitle1: 'Make time for', heroTitle2: 'what matters.', heroSub: 'Your personal schedule, simplified.',
  thisWeek: 'THIS WEEK', focusTime: 'Focus time',
  loginTitle: 'Log in', loginSub: 'Welcome back. Your schedule is ready.',
  signupTitle: 'Create account', signupSub: 'Start organising your life in one place.',
  emailPh: 'you@example.com', passwordPh: 'Enter your password', passwordNewPh: 'At least 6 characters',
  forgot: 'Forgot password?', resetSent: 'We sent a password reset link to your email.', resetNeedEmail: 'Enter your email first.',
  newTo: 'New to Mr. Secretary?', createLink: 'Create an account', haveLead: 'Already have an account?', loginLink: 'Log in',
  signOut: 'Sign out', home: 'Home', agenda: 'Schedule', add: 'Add', search: 'Search', settings: 'Settings',
  inbox: 'Inbox', inboxHint: 'Items the AI is not sure about. Pick a category.',
  job: 'Job', money: 'Money', personal: 'Personal', health: 'Health', family: 'Family',
  ideas: 'Ideas', documents: 'Documents',
  items: 'items', empty: 'Nothing here yet.', recent: 'Recent',
  writeNote: 'Write a note or an appointment',
  notePlaceholder: 'e.g. Dentist on 25 Dec at 2pm, or an idea, a bill...',
  titleOptional: 'Title (optional)', pickPdf: 'Pick a PDF', pickImage: 'Pick an image', takePhoto: 'Take a photo',
  save: 'Save', saving: 'Saving...', saved: 'Saved. The AI is sorting it.',
  processing: 'AI is reading...', needsReview: 'Needs review', error: 'Error',
  category: 'Category', moveTo: 'Move to', delete: 'Delete', confirmDelete: 'Delete this item?', cancel: 'Cancel',
  summary: 'Summary', content: 'Content', due: 'Due', tags: 'Tags', openFile: 'Open file',
  aiSuggests: 'AI suggests', confidence: 'confidence',
  searchPlaceholder: 'Search your archive', askPlaceholder: 'Ask your archive, e.g. "how much was my March electricity bill?"',
  ask: 'Ask', asking: 'Thinking...', answer: 'Answer', sources: 'Sources', searchTab: 'Search', askTab: 'Ask AI',
  newCategory: 'New category', categoryName: 'Category name', addCategory: 'Add category', myCategories: 'My categories',
  language: 'Language', reminders: 'Reminders', remindersHint: 'Get a notification before an appointment or deadline.',
  remindMe: 'Remind me', atTime: 'At the time', min30: '30 minutes before', hour1: '1 hour before', hour3: '3 hours before', day1: '1 day before',
  inLead0: 'Now', inLead30: 'In 30 minutes', inLead60: 'In 1 hour', inLead180: 'In 3 hours', inLead1440: 'Tomorrow',
  agendaEmpty: 'No upcoming appointments. Add one like "Dentist on 25 Dec at 2pm".',
  dateLabel: 'Date (YYYY-MM-DD)', timeLabel: 'Time (HH:MM)', setDue: 'Appointment', saveDue: 'Save date and time', clearDue: 'Remove',
  invalidDue: 'Use a date like 2026-12-25 and a time like 14:30.', today: 'Today', tomorrow: 'Tomorrow', allDay: 'No time set (9:00)',
  notifOff: 'Notifications are turned off for this app. Turn them on in your phone settings to get reminders.',
  authError: 'Could not sign in. Check your email and password.',
  plannerLabel: 'Planner', scheduleTitle: 'Time schedule', scheduleSub: 'Plan and track your activity.',
  tabActive: 'Active', tabPending: 'Pending', tabCompleted: 'Completed',
  inProgress: 'In progress', comingUp: 'Coming up', finishedHead: 'Finished',
  nActivities: '{n} activities', weekWord: 'WEEK {n}', footLocal: 'All times are local', footWeekly: 'WEEKLY SCHEDULE',
  viewBtn: 'View', allDayShort: 'All day', swipeDone: 'Done', swipeBack: 'Move back',
  swipeHint: 'Swipe a card right to mark it as done.', swipeHintBack: 'Swipe a card right to move it back.',
  emptyActive: 'Nothing to do today.', emptyPending: 'No upcoming activities. Add one with +.', emptyCompleted: 'Nothing completed yet.',
  markDone: 'Mark as done', markUndone: 'Move back to schedule',
  searchTitle: "What's on my plate today?", searchPh: 'Search', sortLabel: 'Sort', sortNewest: 'Newest', sortDue: 'Due date', sortAz: 'A to Z',
  filterGroups: 'Groups', clearFilter: 'Show all', noResults: 'Nothing found.', gridView: 'Grid view', listView: 'List view',
  savedLocal: 'Saved. Not sure where it goes? Check the Inbox.',
  nicknameTitle: 'What should I call you?', nicknameSub: 'Pick a nickname. I will use it to greet you.', nicknamePh: 'Your nickname',
  continueBtn: 'Continue', nicknameLabel: 'Nickname', endDateLabel: 'End date, for trips (optional)',
  gMorning: 'Good morning', gAfternoon: 'Good afternoon', gEvening: 'Good evening',
  nextUp: 'Next up', noNext: 'Nothing coming up', noNextHint: 'Add an appointment and it shows here.',
  webNoReminders: 'Phone notifications are not available in the web version yet. Appointments still show in the Agenda and on Home.',
  configMissing: 'Firebase is not set up. Add the EXPO_PUBLIC_FIREBASE_* values (see .env.example) before building. On Netlify, set them under Site configuration > Environment variables, then deploy again.',
  inMin: 'in {n} min', inHr: 'in {n} h', inDay: 'in {n} d', nowWord: 'now',
};

const th: typeof en = {
  appName: 'Mr. Secretary',
  email: 'อีเมล', password: 'รหัสผ่าน', signIn: 'เข้าสู่ระบบ', signUp: 'สร้างบัญชี',
  haveAccount: 'มีบัญชีแล้ว? เข้าสู่ระบบ', noAccount: 'ยังไม่มีบัญชี? สร้างบัญชี',
  heroTitle1: 'จัดเวลาให้กับ', heroTitle2: 'สิ่งที่สำคัญ', heroSub: 'ตารางชีวิตของคุณ ง่ายขึ้นในที่เดียว',
  thisWeek: 'สัปดาห์นี้', focusTime: 'เวลาโฟกัส',
  loginTitle: 'เข้าสู่ระบบ', loginSub: 'ยินดีต้อนรับกลับมา ตารางของคุณพร้อมแล้ว',
  signupTitle: 'สร้างบัญชี', signupSub: 'เริ่มจัดระเบียบชีวิตของคุณในที่เดียว',
  emailPh: 'you@example.com', passwordPh: 'กรอกรหัสผ่าน', passwordNewPh: 'อย่างน้อย 6 ตัวอักษร',
  forgot: 'ลืมรหัสผ่าน?', resetSent: 'ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมลแล้ว', resetNeedEmail: 'กรอกอีเมลก่อน',
  newTo: 'ยังไม่เคยใช้ Mr. Secretary?', createLink: 'สร้างบัญชี', haveLead: 'มีบัญชีแล้ว?', loginLink: 'เข้าสู่ระบบ',
  signOut: 'ออกจากระบบ', home: 'หน้าแรก', agenda: 'นัดหมาย', add: 'เพิ่ม', search: 'ค้นหา', settings: 'ตั้งค่า',
  inbox: 'กล่องรอจัดหมวด', inboxHint: 'รายการที่ AI ไม่แน่ใจ กรุณาเลือกหมวดหมู่',
  job: 'งาน', money: 'การเงิน', personal: 'ส่วนตัว', health: 'สุขภาพ', family: 'ครอบครัว',
  ideas: 'ไอเดีย', documents: 'เอกสาร',
  items: 'รายการ', empty: 'ยังไม่มีรายการ', recent: 'ล่าสุด',
  writeNote: 'เขียนโน้ตหรือนัดหมาย',
  notePlaceholder: 'เช่น นัดหมอฟัน 25 ธ.ค. บ่ายสอง หรือไอเดีย บิล...',
  titleOptional: 'ชื่อเรื่อง (ไม่บังคับ)', pickPdf: 'เลือกไฟล์ PDF', pickImage: 'เลือกรูปภาพ', takePhoto: 'ถ่ายรูป',
  save: 'บันทึก', saving: 'กำลังบันทึก...', saved: 'บันทึกแล้ว AI กำลังจัดหมวดหมู่ให้',
  processing: 'AI กำลังอ่าน...', needsReview: 'รอตรวจสอบ', error: 'ผิดพลาด',
  category: 'หมวดหมู่', moveTo: 'ย้ายไปที่', delete: 'ลบ', confirmDelete: 'ลบรายการนี้?', cancel: 'ยกเลิก',
  summary: 'สรุป', content: 'เนื้อหา', due: 'กำหนด', tags: 'แท็ก', openFile: 'เปิดไฟล์',
  aiSuggests: 'AI แนะนำ', confidence: 'ความมั่นใจ',
  searchPlaceholder: 'ค้นหาในคลังของคุณ', askPlaceholder: 'ถามคลังของคุณ เช่น "ค่าไฟเดือนมีนาคมเท่าไหร่?"',
  ask: 'ถาม', asking: 'กำลังคิด...', answer: 'คำตอบ', sources: 'แหล่งที่มา', searchTab: 'ค้นหา', askTab: 'ถาม AI',
  newCategory: 'หมวดหมู่ใหม่', categoryName: 'ชื่อหมวดหมู่', addCategory: 'เพิ่มหมวดหมู่', myCategories: 'หมวดหมู่ของฉัน',
  language: 'ภาษา', reminders: 'การเตือน', remindersHint: 'รับการแจ้งเตือนก่อนถึงนัดหมายหรือกำหนดส่ง',
  remindMe: 'เตือนฉัน', atTime: 'ตอนถึงเวลา', min30: 'ก่อน 30 นาที', hour1: 'ก่อน 1 ชั่วโมง', hour3: 'ก่อน 3 ชั่วโมง', day1: 'ก่อน 1 วัน',
  inLead0: 'ถึงเวลาแล้ว', inLead30: 'อีก 30 นาที', inLead60: 'อีก 1 ชั่วโมง', inLead180: 'อีก 3 ชั่วโมง', inLead1440: 'พรุ่งนี้',
  agendaEmpty: 'ยังไม่มีนัดหมาย ลองเพิ่ม เช่น "นัดหมอฟัน 25 ธ.ค. บ่ายสอง"',
  dateLabel: 'วันที่ (ปปปป-ดด-วว)', timeLabel: 'เวลา (ชช:นน)', setDue: 'นัดหมาย', saveDue: 'บันทึกวันและเวลา', clearDue: 'ลบ',
  invalidDue: 'ใช้วันที่แบบ 2026-12-25 และเวลาแบบ 14:30', today: 'วันนี้', tomorrow: 'พรุ่งนี้', allDay: 'ไม่ระบุเวลา (09:00)',
  notifOff: 'การแจ้งเตือนของแอปนี้ถูกปิดอยู่ เปิดได้ในการตั้งค่าโทรศัพท์เพื่อรับการเตือน',
  authError: 'เข้าสู่ระบบไม่สำเร็จ ตรวจสอบอีเมลและรหัสผ่าน',
  plannerLabel: 'แพลนเนอร์', scheduleTitle: 'ตารางเวลา', scheduleSub: 'วางแผนและติดตามกิจกรรมของคุณ',
  tabActive: 'กำลังทำ', tabPending: 'รอดำเนินการ', tabCompleted: 'เสร็จแล้ว',
  inProgress: 'กำลังดำเนินการ', comingUp: 'กำลังจะมาถึง', finishedHead: 'ทำเสร็จแล้ว',
  nActivities: '{n} กิจกรรม', weekWord: 'สัปดาห์ {n}', footLocal: 'เวลาทั้งหมดเป็นเวลาท้องถิ่น', footWeekly: 'ตารางรายสัปดาห์',
  viewBtn: 'ดู', allDayShort: 'ทั้งวัน', swipeDone: 'เสร็จแล้ว', swipeBack: 'ย้ายกลับ',
  swipeHint: 'ปัดการ์ดไปทางขวาเพื่อทำเครื่องหมายว่าเสร็จ', swipeHintBack: 'ปัดการ์ดไปทางขวาเพื่อย้ายกลับ',
  emptyActive: 'วันนี้ไม่มีอะไรต้องทำ', emptyPending: 'ยังไม่มีกิจกรรมที่กำลังจะถึง เพิ่มได้ด้วยปุ่ม +', emptyCompleted: 'ยังไม่มีกิจกรรมที่เสร็จ',
  markDone: 'ทำเครื่องหมายว่าเสร็จ', markUndone: 'ย้ายกลับไปตารางเวลา',
  searchTitle: 'วันนี้มีอะไรบ้าง?', searchPh: 'ค้นหา', sortLabel: 'เรียง', sortNewest: 'ใหม่สุด', sortDue: 'วันนัด', sortAz: 'ก ถึง ฮ, A ถึง Z',
  filterGroups: 'กลุ่ม', clearFilter: 'แสดงทั้งหมด', noResults: 'ไม่พบรายการ', gridView: 'มุมมองตาราง', listView: 'มุมมองรายการ',
  savedLocal: 'บันทึกแล้ว ถ้าไม่แน่ใจว่าอยู่หมวดไหนจะอยู่ในกล่องรอจัดหมวด',
  nicknameTitle: 'ให้เรียกคุณว่าอะไรดี?', nicknameSub: 'ตั้งชื่อเล่น แล้วฉันจะใช้ทักทายคุณ', nicknamePh: 'ชื่อเล่นของคุณ',
  continueBtn: 'ต่อไป', nicknameLabel: 'ชื่อเล่น', endDateLabel: 'วันสิ้นสุด สำหรับทริป (ไม่บังคับ)',
  gMorning: 'สวัสดีตอนเช้า', gAfternoon: 'สวัสดีตอนบ่าย', gEvening: 'สวัสดีตอนเย็น',
  nextUp: 'นัดถัดไป', noNext: 'ยังไม่มีนัดหมาย', noNextHint: 'เพิ่มนัดหมายแล้วจะแสดงตรงนี้',
  webNoReminders: 'เวอร์ชันเว็บยังส่งการแจ้งเตือนเข้าโทรศัพท์ไม่ได้ แต่ยังดูนัดหมายได้ในแท็บนัดหมายและหน้าแรก',
  configMissing: 'ยังไม่ได้ตั้งค่า Firebase ใส่ค่า EXPO_PUBLIC_FIREBASE_* (ดูไฟล์ .env.example) ก่อนสร้างเว็บ ถ้าใช้ Netlify ให้ตั้งที่ Site configuration > Environment variables แล้ว deploy ใหม่',
  inMin: 'อีก {n} นาที', inHr: 'อีก {n} ชม.', inDay: 'อีก {n} วัน', nowWord: 'ตอนนี้',
};

const dict = { en, th };
export type TKey = keyof typeof en;

function deviceLang(): Lang {
  return getLocales()[0]?.languageCode === 'th' ? 'th' : 'en';
}

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }
const I18n = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (k) => en[k] });
const KEY = 'pref:lang';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLang());
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v === 'en' || v === 'th') setLangState(v); }).catch(() => {});
  }, []);
  const value = useMemo<Ctx>(() => ({
    lang,
    setLang: (l) => { setLangState(l); AsyncStorage.setItem(KEY, l).catch(() => {}); },
    t: (k) => dict[lang][k] ?? en[k],
  }), [lang]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
