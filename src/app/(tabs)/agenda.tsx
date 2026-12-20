import React from 'react';
import { FlatList, Text } from 'react-native';
import { useArchive } from '../../lib/data';
import { upcoming } from '../../lib/datetime';
import { useI18n } from '../../lib/i18n';
import { ItemRow, useTheme } from '../../lib/ui';

/** Appointments and deadlines the AI found, soonest first. */
export default function Agenda() {
  const th = useTheme();
  const { t } = useI18n();
  const { items, categories } = useArchive();
  return (
    <FlatList
      style={{ backgroundColor: th.bg }} contentContainerStyle={{ padding: 16 }}
      data={upcoming(items)} keyExtractor={(i) => i.id}
      renderItem={({ item }) => <ItemRow item={item} categories={categories} />}
      ListEmptyComponent={<Text style={{ color: th.sub, textAlign: 'center', marginTop: 40 }}>{t('agendaEmpty')}</Text>}
    />
  );
}
