import Anthropic from '@anthropic-ai/sdk';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';

// Must match EXPO_PUBLIC_FUNCTIONS_REGION in the app's .env.
const REGION = 'asia-southeast1';
setGlobalOptions({ region: REGION, maxInstances: 10 });
initializeApp();

const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');
const CLASSIFY_MODEL = process.env.CLASSIFY_MODEL ?? 'claude-haiku-5-5';
const ASK_MODEL = process.env.ASK_MODEL ?? 'claude-sonnet-5-5';

/** Below this the item goes to the user's Inbox instead of a category. */
const MIN_CONFIDENCE = 0.6;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_TEXT = 20000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** A real calendar date: rejects shapes like 2026-02-30 that Date would roll over to March. */
function isRealDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

const BUILTIN: Record<string, string> = {
  job: 'Job: work, career, projects, meetings, clients, colleagues, professional ideas',
  money: 'Money: bills, receipts, invoices, banking, taxes, budgets, salary, investments, debts',
  personal: 'Personal: everyday life, hobbies, journal, shopping, travel, relationships, personal to-dos',
  health: 'Health: medical records, prescriptions, doctor and dentist appointments, fitness, insurance claims',
  family: 'Family: family members, children, school, household matters',
  ideas: 'Ideas: new ideas, brainstorms, inspiration not tied to a specific job or area',
  documents: 'Documents: IDs, contracts, certificates, official letters, manuals, warranties',
};

interface CategoryDoc { key?: string; name?: string }

function describeCategories(cats: Record<string, CategoryDoc>): string {
  return Object.entries(cats)
    .map(([id, c]) => `- ${id}: ${c.key ? BUILTIN[c.key] ?? c.key : `${c.name} (custom category)`}`)
    .join('\n');
}

function client(): Anthropic {
  return new Anthropic({ apiKey: ANTHROPIC_API_KEY.value() });
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "2026-12-20 (Sunday)" for a YYYY-MM-DD string; computed in UTC so the weekday matches the date. */
function dayName(date: string): string {
  return `${date} (${WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]})`;
}

/* ------------------------------------------------------------------ */
/* Classify every new item                                             */
/* ------------------------------------------------------------------ */

type ImageType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';
const IMAGE_TYPES: ImageType[] = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const classifyItem = onDocumentCreated(
  { document: 'users/{uid}/items/{itemId}', secrets: [ANTHROPIC_API_KEY], timeoutSeconds: 300, memory: '512MiB' },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const item = snap.data();
    if (item.status !== 'processing') return;

    const db = getFirestore();
    const userRef = db.collection('users').doc(event.params.uid);
    try {
      const [catSnap, corrSnap] = await Promise.all([
        userRef.collection('categories').get(),
        userRef.collection('items').where('corrected', '==', true).limit(10).get(),
      ]);
      const cats: Record<string, CategoryDoc> = {};
      catSnap.forEach((d) => { cats[d.id] = d.data() as CategoryDoc; });
      const ids = Object.keys(cats);
      if (!ids.length) throw new Error('No categories found for user');

      const examples = corrSnap.docs
        .map((d) => d.data())
        .filter((d) => ids.includes(d.category))
        .map((d) => `- "${String(d.title).slice(0, 80)}" -> ${d.category}`)
        .join('\n');

      // The phone's own clock, so "tomorrow" and "Friday" resolve in the user's time zone.
      const today = DATE_RE.test(item.localDate ?? '') ? item.localDate : new Date().toISOString().slice(0, 10);
      const now = TIME_RE.test(item.localTime ?? '') ? ` at ${item.localTime}` : '';

      const content = await buildContent(item);
      const system =
        `You are a personal secretary who files the user's notes, PDFs and images into categories.\n` +
        `Categories (use the id exactly):\n${describeCategories(cats)}\n\n` +
        (examples ? `The user has manually corrected earlier decisions; follow their taste:\n${examples}\n\n` : '') +
        `Write the title and summary in the same language as the content (English or Thai). ` +
        `Set confidence below ${MIN_CONFIDENCE} when the item could fit several categories or you cannot read it.\n\n` +
        `Appointments and deadlines: the user's current local date is ${dayName(today)}${now}. ` +
        `When the content names a future appointment, event or deadline, set due_date to its date (YYYY-MM-DD) and, ` +
        `only if a clock time is stated or clearly implied, due_time as 24-hour HH:MM in the user's local time ` +
        `(for example "2pm" or Thai "บ่ายสอง" or "14.00 น." is 14:00; "morning" alone is not a time). ` +
        `Resolve relative dates such as "tomorrow", "next Friday", "พรุ่งนี้" or "วันศุกร์หน้า" from today's date. ` +
        `Thai dates may use the Buddhist Era (พ.ศ.): subtract 543 to get the Gregorian year. ` +
        `If the year is missing, use the next occurrence of that date. ` +
        `A trip or event that spans several days ("11-16 มกรา 70", "Jan 11-16") is one item: due_date is the first day and due_end_date the last day. ` +
        `A year written with two digits in a Thai note is a Buddhist Era year ("70" is พ.ศ. 2570, which is 2027). ` +
        `Leave due_end_date null for a single day. ` +
        `Use a date only when the content really contains one; otherwise leave due_date and due_time null. ` +
        `For an appointment, make the title say what it is, such as "Dentist appointment".`;

      const res = await client().messages.create({
        model: CLASSIFY_MODEL,
        max_tokens: 8000,
        system,
        tools: [{
          name: 'file_item',
          description: 'File the item into one category.',
          input_schema: {
            type: 'object',
            properties: {
              category: { type: 'string', enum: ids },
              confidence: { type: 'number', description: '0 to 1' },
              title: { type: 'string', description: 'Short title, max 80 characters' },
              summary: { type: 'string', description: 'One or two sentences' },
              tags: { type: 'array', items: { type: 'string' }, description: '2-5 short lowercase tags' },
              due_date: { type: ['string', 'null'], description: 'YYYY-MM-DD date of an appointment or deadline, or null' },
              due_end_date: { type: ['string', 'null'], description: 'YYYY-MM-DD last day of a multi-day trip or event, or null for a single day' },
              due_time: { type: ['string', 'null'], description: 'HH:MM 24-hour time of the appointment, or null when no time is given' },
              extracted_text: { type: 'string', description: 'For PDFs and images: the full text you can read. Empty for notes.' },
            },
            required: ['category', 'confidence', 'title', 'summary', 'tags', 'due_date', 'due_end_date', 'due_time'],
          },
        }],
        tool_choice: { type: 'tool', name: 'file_item' },
        messages: [{ role: 'user', content }],
      });

      const block = res.content.find((b) => b.type === 'tool_use');
      if (!block || block.type !== 'tool_use') throw new Error('Model returned no result');
      const r = block.input as {
        category: string; confidence: number; title: string; summary: string; tags?: string[];
        due_date?: string | null; due_end_date?: string | null; due_time?: string | null; extracted_text?: string;
      };

      const confidence = Math.max(0, Math.min(1, Number(r.confidence) || 0));
      const sure = ids.includes(r.category) && confidence >= MIN_CONFIDENCE;
      const dueDate = r.due_date && isRealDate(r.due_date) ? r.due_date : null;
      const dueEndDate = dueDate && r.due_end_date && isRealDate(r.due_end_date) && r.due_end_date > dueDate ? r.due_end_date : null;
      await snap.ref.update({
        category: sure ? r.category : 'inbox',
        suggestedCategory: ids.includes(r.category) ? r.category : null,
        confidence,
        status: sure ? 'done' : 'needs_review',
        title: item.title?.trim() || String(r.title ?? '').slice(0, 120),
        summary: String(r.summary ?? '').slice(0, 600),
        tags: (r.tags ?? []).slice(0, 8).map((t) => String(t).toLowerCase()),
        dueDate,
        dueEndDate,
        // A time only means something together with a date.
        dueTime: dueDate && r.due_time && TIME_RE.test(r.due_time) ? r.due_time : null,
        ...(item.type === 'note' ? {} : { text: String(r.extracted_text ?? '').slice(0, MAX_TEXT) }),
      });
    } catch (e) {
      console.error('classifyItem failed', event.params.itemId, e);
      await snap.ref.update({ status: 'error', category: 'inbox', error: e instanceof Error ? e.message : String(e) });
    }
  },
);

async function buildContent(item: FirebaseFirestore.DocumentData): Promise<Anthropic.ContentBlockParam[]> {
  if (item.type === 'note') {
    return [{ type: 'text', text: `${item.title ? `Title: ${item.title}\n` : ''}Note:\n${String(item.text).slice(0, MAX_TEXT)}` }];
  }
  const [meta] = await getStorage().bucket().file(item.storagePath).getMetadata();
  if (Number(meta.size) > MAX_FILE_BYTES) throw new Error('File is larger than 20 MB');
  const [buf] = await getStorage().bucket().file(item.storagePath).download();
  const data = buf.toString('base64');
  const ask: Anthropic.ContentBlockParam = { type: 'text', text: `File name: ${item.fileName}\nRead this file, extract its text, and file it.` };

  if (item.type === 'pdf') {
    return [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } }, ask];
  }
  const mt = IMAGE_TYPES.find((t) => t === item.mimeType);
  if (!mt) throw new Error(`Unsupported image type: ${item.mimeType}`);
  return [{ type: 'image', source: { type: 'base64', media_type: mt, data } }, ask];
}

/* ------------------------------------------------------------------ */
/* Ask the archive                                                     */
/* ------------------------------------------------------------------ */

export const askArchive = onCall(
  { secrets: [ANTHROPIC_API_KEY], timeoutSeconds: 120 },
  async (req) => {
    const uid = req.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in first');
    const question = String(req.data?.question ?? '').trim().slice(0, 1000);
    if (!question) throw new HttpsError('invalid-argument', 'Empty question');
    const lang = req.data?.lang === 'th' ? 'Thai' : 'English';
    const today = DATE_RE.test(req.data?.today ?? '') ? req.data.today : new Date().toISOString().slice(0, 10);

    const snap = await getFirestore()
      .collection('users').doc(uid).collection('items')
      .orderBy('createdAt', 'desc').limit(300).get();
    if (snap.empty) return { answer: lang === 'Thai' ? 'ยังไม่มีข้อมูลในคลังของคุณ' : 'Your archive is empty.', sources: [] };

    const ids = new Set(snap.docs.map((d) => d.id));
    const catalog = snap.docs.map((d) => {
      const i = d.data();
      return JSON.stringify({
        id: d.id, added: new Date(i.createdAt).toISOString().slice(0, 10), category: i.category,
        title: i.title, summary: i.summary, due: i.dueDate, dueEnd: i.dueEndDate, dueTime: i.dueTime, tags: i.tags,
        text: String(i.text ?? '').slice(0, 600),
      });
    }).join('\n');

    const res = await client().messages.create({
      model: ASK_MODEL,
      max_tokens: 2000,
      system:
        `You answer questions using ONLY the user's personal archive below (one JSON item per line). ` +
        `Today is ${dayName(today)}. "due", "dueEnd" and "dueTime" are appointment or deadline dates and times; "dueEnd" is the last day of a multi-day trip. ` +
        `If the archive does not contain the answer, say so plainly. Reply in ${lang}. Be concise. ` +
        `List the ids of the items you relied on.\n\nARCHIVE:\n${catalog}`,
      tools: [{
        name: 'answer',
        description: 'Give the final answer.',
        input_schema: {
          type: 'object',
          properties: { answer: { type: 'string' }, source_ids: { type: 'array', items: { type: 'string' } } },
          required: ['answer', 'source_ids'],
        },
      }],
      tool_choice: { type: 'tool', name: 'answer' },
      messages: [{ role: 'user', content: question }],
    });

    const block = res.content.find((b) => b.type === 'tool_use');
    if (!block || block.type !== 'tool_use') throw new HttpsError('internal', 'No answer');
    const out = block.input as { answer: string; source_ids?: string[] };
    return { answer: out.answer, sources: (out.source_ids ?? []).filter((id) => ids.has(id)).slice(0, 8) };
  },
);
