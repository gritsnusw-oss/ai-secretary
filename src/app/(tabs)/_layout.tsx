import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { useArchive } from '../../lib/data';
import { useI18n } from '../../lib/i18n';
import { syncReminders } from '../../lib/notifications';
import { usePrefs } from '../../lib/prefs';
import { useTheme } from '../../lib/ui';

const LEAD_KEYS = { 0: 'inLead0', 30: 'inLead30', 60: 'inLead60', 180: 'inLead180', 1440: 'inLead1440' } as const;

export default function TabsLayout() {
  const { t, lang } = useI18n();
  const th = useTheme();
  const { items } = useArchive();
  const [prefs] = usePrefs();

  // Keep local notifications in step with the items' dates and times and the chosen lead times.
  useEffect(() => {
    syncReminders(
      items, prefs.leads,
      { lead: (m) => t(LEAD_KEYS[m as keyof typeof LEAD_KEYS] ?? 'inLead0') },
      prefs.remindersOn,
    ).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, prefs, lang]);

  // No bottom bar: navigation is the top bar (profile, Add, menu) drawn by ScreenHeader on each page.
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: th.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="agenda" />
      <Tabs.Screen name="add" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
