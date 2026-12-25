export type ItemType = 'note' | 'pdf' | 'image';
export type ItemStatus = 'processing' | 'done' | 'needs_review' | 'error';

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  /** Text typed by the user, or text extracted from the PDF / image by the AI. */
  text: string;
  summary?: string;
  tags: string[];
  /** Category id, or 'inbox' while the AI is unsure. */
  category: string;
  suggestedCategory?: string;
  confidence?: number;
  /** Local calendar date (YYYY-MM-DD) of an appointment or deadline found in the content. */
  dueDate?: string | null;
  /** Last day of a multi-day event such as a trip (YYYY-MM-DD); empty for a single day. */
  dueEndDate?: string | null;
  /** True once the user swiped the activity as done (Schedule > Completed). */
  completed?: boolean;
  completedAt?: number;
  /** Local time (HH:MM, 24h) of the appointment, when the content names one. */
  dueTime?: string | null;
  status: ItemStatus;
  storagePath?: string;
  fileUrl?: string;
  fileName?: string;
  mimeType?: string;
  /** True once the user has moved the item by hand; used as a learning example. */
  corrected?: boolean;
  createdAt: number;
  /** The phone's local date and time when the item was added; lets the AI resolve "tomorrow". */
  localDate?: string;
  localTime?: string;
  error?: string;
}

export interface Category {
  id: string;
  /** Built-in categories are translated through i18n using this key. */
  key?: string;
  /** Name for custom categories. */
  name?: string;
  icon: string;
  color: string;
  order: number;
}

export const INBOX = 'inbox';
