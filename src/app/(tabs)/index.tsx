import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useArchive } from '../../lib/data';
import { useI18n } from '../../lib/i18n';
import { INBOX } from '../../lib/types';
import { ItemRow, s, useCategoryName, useTheme } from '../../lib/ui';

export default function Home() {
  const th = useTheme();
  const { t } = useI18n();
  const { items, categories, loading } = useArchive();
  const catName = useCategoryName();
  const inbox = items.filter((i) => i.category === INBOX);
  const open = (id: string) => router.push({ pathname: '/category/[id]', params: { id } });

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <ScrollView style={{ backgroundColor: th.bg }} contentContainerStyle={{ padding: 16 }}>
      {inbox.length > 0 && (
        <Pressable onPress={() => open(INBOX)} style={{ backgroundColor: '#fef3c7', padding: 14, borderRadius: 14, marginBottom: 16 }}>
          <Text style={{ fontWeight: '700', color: '#92400e' }}>📥 {t('inbox')} ({inbox.length})</Text>
          <Text style={{ color: '#92400e' }}>{t('inboxHint')}</Text>
        </Pressable>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {categories.map((c) => {
          const n = items.filter((i) => i.category === c.id).length;
          return (
            <Pressable key={c.id} onPress={() => open(c.id)}
              style={{ width: '47%', backgroundColor: th.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: th.border }}>
              <Text style={{ fontSize: 28 }}>{c.icon}</Text>
              <Text style={{ color: th.text, fontWeight: '700', marginTop: 6 }}>{catName(c)}</Text>
              <Text style={{ color: c.color }}>{n} {t('items')}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[s.h1, { color: th.text, marginTop: 24, marginBottom: 12, fontSize: 18 }]}>{t('recent')}</Text>
      {items.slice(0, 5).map((i) => <ItemRow key={i.id} item={i} categories={categories} />)}
    </ScrollView>
  );
}
