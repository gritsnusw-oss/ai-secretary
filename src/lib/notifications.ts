import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { dueAt } from './datetime';
import { Item } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

const KEY = 'reminders:v2';
/** What was scheduled for each item, so we only reschedule when something changed. */
type Scheduled = Record<string, { sig: string; ids: string[] }>;

export const remindersSupported = true;

/** True when the phone has notifications turned off for this app and will not ask again. */
export async function notificationsBlocked(): Promise<boolean> {
  const p = await Notifications.getPermissionsAsync();
  return !p.granted && !p.canAskAgain;
}

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders', importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export interface ReminderText {
  /** Body for a given lead time in minutes, e.g. "In 1 hour". */
  lead: (minutes: number) => string;
}

const cancel = (ids: string[]) =>
  Promise.all(ids.map((n) => Notifications.cancelScheduledNotificationAsync(n).catch(() => {})));

/**
 * Schedules a local notification for every future (due moment - lead) of every item with a due date.
 * Idempotent: it remembers what it scheduled and only reschedules an item when its date, time,
 * title or the chosen lead times change. Works offline; nothing is sent from a server.
 */
export async function syncReminders(
  items: Item[], leads: number[], text: ReminderText, enabled: boolean,
): Promise<void> {
  const stored: Scheduled = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
  const next: Scheduled = {};
  const wanted = new Map<string, { sig: string; item: Item }>();
  if (enabled) {
    for (const item of items) {
      if (dueAt(item)) wanted.set(item.id, { sig: [item.dueDate, item.dueTime, item.title, leads.join(',')].join('|'), item });
    }
  }

  for (const [id, s] of Object.entries(stored)) {
    if (wanted.get(id)?.sig === s.sig) next[id] = s;
    else await cancel(s.ids);
  }
  if (!wanted.size || !(await ensurePermission())) {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    return;
  }

  for (const [id, { sig, item }] of wanted) {
    if (next[id]) continue;
    const due = dueAt(item)!;
    const ids: string[] = [];
    for (const lead of leads) {
      const when = new Date(due.getTime() - lead * 60_000);
      if (when.getTime() <= Date.now()) continue;
      ids.push(await Notifications.scheduleNotificationAsync({
        content: {
          title: item.title || item.summary || '⏰',
          body: `${text.lead(lead)}${item.dueTime ? ` · ${item.dueTime}` : ''}`,
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'reminders' },
      }));
    }
    // Keep the entry even when every lead time is already past, so we do not retry on each sync.
    next[id] = { sig, ids };
  }
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}
