import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { useArchive } from '../../lib/data';
import { useI18n } from '../../lib/i18n';
import { syncReminders } from '../../lib/notifications';
import { usePrefs } from '../../lib/prefs';
import { useTheme } from '../../lib/ui';

const icon = (e: string) => () => <Text style={{ fontSize: 20 }}>{e}</Text>;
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

  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: th.card }, headerTintColor: th.text,
      tabBarStyle: { backgroundColor: th.card, borderTopColor: th.border },
    }}>
      <Tabs.Screen name="index" options={{ title: t('home'), tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="agenda" options={{ title: t('agenda'), tabBarIcon: icon('📅') }} />
      <Tabs.Screen name="add" options={{ title: t('add'), tabBarIcon: icon('➕') }} />
      <Tabs.Screen name="search" options={{ title: t('search'), tabBarIcon: icon('🔎') }} />
      <Tabs.Screen name="settings" options={{ title: t('settings'), tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
