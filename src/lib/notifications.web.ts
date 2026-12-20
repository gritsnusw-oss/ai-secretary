import { Item } from './types';

// Browsers cannot schedule notifications for a closed tab without Web Push, so the web build
// shows appointments in the Agenda and on Home but does not schedule phone notifications.
export const remindersSupported = false;

export async function ensurePermission(): Promise<boolean> {
  return false;
}

export async function notificationsBlocked(): Promise<boolean> {
  return false;
}

export interface ReminderText {
  lead: (minutes: number) => string;
}

export async function syncReminders(
  _items: Item[], _leads: number[], _text: ReminderText, _enabled: boolean,
): Promise<void> {}
