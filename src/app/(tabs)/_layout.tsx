import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useArchive } from '../../lib/data';
import { useI18n } from '../../lib/i18n';
import { syncReminders } from '../../lib/notifications';
import { usePrefs } from '../../lib/prefs';
import { WEB_BADGE_LIFT, tint, useTheme } from '../../lib/ui';

const icon = (e: string) => () => <Text style={{ fontSize: 20 }}>{e}</Text>;
const LEAD_KEYS = { 0: 'inLead0', 30: 'inLead30', 60: 'inLead60', 180: 'inLead180', 1440: 'inLead1440' } as const;

export default function TabsLayout() {
  const { t, lang } = useI18n();
  const th = useTheme();
  const insets = useSafeAreaInsets();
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
      headerShown: false,
      sceneStyle: { backgroundColor: th.bg },
      tabBarActiveTintColor: th.primary,
      tabBarInactiveTintColor: th.sub,
      tabBarActiveBackgroundColor: tint(th.primary, 0.12),
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      tabBarItemStyle: { borderRadius: 18, marginHorizontal: 1, marginVertical: 6 },
      // A floating rounded bar, so content scrolls underneath it.
      tabBarStyle: {
        position: 'absolute', left: 12, right: 12, bottom: Math.max(insets.bottom, 12) + WEB_BADGE_LIFT,
        height: 66, borderRadius: 26, borderTopWidth: 0, backgroundColor: th.card, paddingHorizontal: 4, ...th.shadow,
      },
    }}>
      <Tabs.Screen name="index" options={{ title: t('home'), tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="agenda" options={{ title: t('agenda'), tabBarIcon: icon('📅') }} />
      <Tabs.Screen name="add" options={{
        title: t('add'), tabBarLabel: () => null, tabBarActiveBackgroundColor: 'transparent',
        tabBarIcon: () => (
          <View style={{
            width: 48, height: 48, borderRadius: 17, backgroundColor: th.primary, alignItems: 'center',
            justifyContent: 'center', marginTop: -20, shadowColor: th.primary, shadowOpacity: 0.45,
            shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 6,
          }}>
            <Text style={{ color: '#fff', fontSize: 28, lineHeight: 30, fontWeight: '300' }}>+</Text>
          </View>
        ),
      }} />
      <Tabs.Screen name="search" options={{ title: t('search'), tabBarIcon: icon('🔎') }} />
      <Tabs.Screen name="settings" options={{ title: t('settings'), tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
