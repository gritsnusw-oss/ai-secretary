import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Reminder lead times in minutes before the due moment. */
export const LEAD_OPTIONS = [0, 30, 60, 180, 1440] as const;
export interface Prefs { remindersOn: boolean; leads: number[] }

const KEY = 'prefs:v2';
let value: Prefs = { remindersOn: true, leads: [60, 1440] };
let loaded = false;
const listeners = new Set<(p: Prefs) => void>();

/** Preferences persisted on the device and shared by every screen that uses them. */
export function usePrefs(): [Prefs, (patch: Partial<Prefs>) => void] {
  const [prefs, setPrefs] = useState(value);
  useEffect(() => {
    listeners.add(setPrefs);
    if (!loaded) {
      loaded = true;
      AsyncStorage.getItem(KEY).then((raw) => {
        if (raw) { value = { ...value, ...JSON.parse(raw) }; listeners.forEach((l) => l(value)); }
      }).catch(() => {});
    }
    return () => { listeners.delete(setPrefs); };
  }, []);
  return [prefs, (patch) => {
    value = { ...value, ...patch };
    listeners.forEach((l) => l(value));
    AsyncStorage.setItem(KEY, JSON.stringify(value)).catch(() => {});
  }];
}
