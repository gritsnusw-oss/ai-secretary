import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useArchive } from '../../lib/data';
import { localDateString, upcoming } from '../../lib/datetime';
import { useI18n } from '../../lib/i18n';
import { ItemRow, ScreenHeader, TAB_BAR_SPACE, useTheme } from '../../lib/ui';

/** Appointments and deadlines the AI found, soonest first, grouped by day. */
export default function Agenda() {
  const th = useTheme();
  const { t } = useI18n();
  const { items, categories } = useArchive();
  const list = upcoming(items);
  const today = localDateString();
  const tomorrow = localDateString(new Date(Date.now() + 86_400_000));
  const dayLabel = (d: string) => (d === today ? t('today') : d === tomorrow ? t('tomorrow') : d);

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScreenHeader title={t('agenda')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_SPACE }}>
        {list.length === 0 ? (
          <Text style={{ color: th.sub, textAlign: 'center', marginTop: 40, lineHeight: 22 }}>{t('agendaEmpty')}</Text>
        ) : list.map((item, i) => (
          <View key={item.id}>
            {item.dueDate !== list[i - 1]?.dueDate && (
              <Text style={{ color: th.sub, fontWeight: '800', fontSize: 13, marginTop: i ? 14 : 0, marginBottom: 8, marginLeft: 4 }}>
                {dayLabel(item.dueDate!)}
              </Text>
            )}
            <ItemRow item={item} categories={categories} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
