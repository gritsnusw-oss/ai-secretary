import React from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import { dueAt, localDateString } from './datetime';
import { TKey, useI18n } from './i18n';
import { Category, INBOX, Item } from './types';

export function useTheme() {
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    bg: dark ? '#0b0f14' : '#f6f7f9',
    card: dark ? '#161c24' : '#ffffff',
    text: dark ? '#f2f4f7' : '#101828',
    sub: dark ? '#98a2b3' : '#667085',
    border: dark ? '#263040' : '#e4e7ec',
    primary: '#2563eb',
  };
}

export function useCategoryName() {
  const { t } = useI18n();
  return (c?: Category) => (!c ? t('inbox') : c.key ? t(c.key as TKey) : c.name ?? '');
}

/** "Today 14:30", "Tomorrow", or the date, for an item's due moment. */
export function useDueLabel() {
  const { t } = useI18n();
  return (item: Item): string => {
    const at = dueAt(item);
    if (!at || !item.dueDate) return '';
    const today = localDateString();
    const tomorrow = localDateString(new Date(Date.now() + 86_400_000));
    const day = item.dueDate === today ? t('today') : item.dueDate === tomorrow ? t('tomorrow') : item.dueDate;
    return item.dueTime ? `${day} ${item.dueTime}` : day;
  };
}

export function ItemRow({ item, categories }: { item: Item; categories: Category[] }) {
  const th = useTheme();
  const { t } = useI18n();
  const catName = useCategoryName();
  const dueLabel = useDueLabel();
  const cat = categories.find((c) => c.id === item.category);
  const icon = item.type === 'pdf' ? '📕' : item.type === 'image' ? '🖼️' : '📝';
  const status =
    item.status === 'processing' ? t('processing') : item.status === 'error' ? t('error')
    : item.category === INBOX ? t('needsReview') : catName(cat);
  const due = dueLabel(item);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
      style={[s.row, { backgroundColor: th.card, borderColor: th.border }]}
    >
      <Text style={s.icon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[s.title, { color: th.text }]}>
          {item.title || item.text.slice(0, 60) || item.fileName || '…'}
        </Text>
        <Text numberOfLines={2} style={{ color: th.sub, marginTop: 2 }}>
          {item.summary || item.text.slice(0, 120)}
        </Text>
        <Text style={{ color: cat?.color ?? th.sub, marginTop: 4, fontSize: 12, fontWeight: '600' }}>
          {status}{due ? `  ·  ⏰ ${due}` : ''}
        </Text>
      </View>
    </Pressable>
  );
}

export function Button({ label, onPress, disabled, secondary }: {
  label: string; onPress: () => void; disabled?: boolean; secondary?: boolean;
}) {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress} disabled={disabled}
      style={[s.btn, { backgroundColor: secondary ? th.card : th.primary, borderColor: th.border, opacity: disabled ? 0.5 : 1 }]}
    >
      <Text style={{ color: secondary ? th.text : '#fff', fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  icon: { fontSize: 24 },
  title: { fontSize: 16, fontWeight: '600' },
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16 },
  h1: { fontSize: 24, fontWeight: '700' },
});
