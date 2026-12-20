import React from 'react';
import { FlatList, Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useArchive } from '../../lib/data';
import { useI18n } from '../../lib/i18n';
import { INBOX } from '../../lib/types';
import { ItemRow, useCategoryName, useTheme } from '../../lib/ui';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const th = useTheme();
  const { t } = useI18n();
  const { items, categories } = useArchive();
  const catName = useCategoryName();
  const cat = categories.find((c) => c.id === id);
  const list = items.filter((i) => i.category === id);
  const title = id === INBOX ? `📥 ${t('inbox')}` : `${cat?.icon ?? ''} ${catName(cat)}`;
  return (
    <>
      <Stack.Screen options={{ title, headerShadowVisible: false, headerStyle: { backgroundColor: th.bg } }} />
      <FlatList
        style={{ backgroundColor: th.bg }} contentContainerStyle={{ padding: 16 }}
        data={list} keyExtractor={(i) => i.id}
        renderItem={({ item }) => <ItemRow item={item} categories={categories} />}
        ListEmptyComponent={<Text style={{ color: th.sub, textAlign: 'center', marginTop: 40 }}>{t('empty')}</Text>}
      />
    </>
  );
}
