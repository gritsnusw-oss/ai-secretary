import React, { useEffect, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { moveItem, removeItem, setCompleted, setDue, useArchive } from '../../lib/data';
import { isDate, isTime } from '../../lib/datetime';
import { confirmAction, notify } from '../../lib/dialog';
import { useI18n } from '../../lib/i18n';
import { INBOX } from '../../lib/types';
import { Button, s, useCategoryName, useDueLabel, useTheme } from '../../lib/ui';

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const th = useTheme();
  const { t } = useI18n();
  const { items, categories } = useArchive();
  const catName = useCategoryName();
  const dueLabel = useDueLabel();
  const item = items.find((i) => i.id === id);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [endDate, setEndDate] = useState('');

  // Fill the editor once the AI has written the date and time.
  useEffect(() => {
    setDate(item?.dueDate ?? ''); setTime(item?.dueTime ?? ''); setEndDate(item?.dueEndDate ?? '');
  }, [item?.dueDate, item?.dueTime, item?.dueEndDate]);
  if (!item) return null;

  const suggested = categories.find((c) => c.id === item.suggestedCategory);
  const confirmDelete = () =>
    confirmAction(t('confirmDelete'), async () => { await removeItem(item); router.back(); },
      { ok: t('delete'), cancel: t('cancel') });
  const saveDue = () => {
    if (!isDate(date) || (time !== '' && !isTime(time)) || (endDate !== '' && (!isDate(endDate) || endDate < date))) return notify(t('invalidDue'));
    return setDue(item, date, time || null, endDate || null);
  };
  const h = { color: th.sub, fontWeight: '600' as const, marginTop: 16, marginBottom: 4 };
  const input = [s.input, { color: th.text, backgroundColor: th.card, flex: 1 }, th.shadow];

  return (
    <ScrollView style={{ backgroundColor: th.bg }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: item.title || '', headerShadowVisible: false, headerStyle: { backgroundColor: th.bg } }} />
      {item.type === 'image' && item.fileUrl && (
        <Image source={{ uri: item.fileUrl }} style={{ width: '100%', height: 240, borderRadius: 14 }} resizeMode="contain" />
      )}
      {item.type === 'pdf' && item.fileUrl && <Button secondary label={`📕 ${t('openFile')}`} onPress={() => Linking.openURL(item.fileUrl!)} />}
      <Text style={{ color: th.text, fontSize: 22, fontWeight: '700', marginTop: 12 }}>{item.title}</Text>

      {item.category === INBOX && suggested && (
        <Text style={{ color: '#92400e', marginTop: 8 }}>
          {t('aiSuggests')}: {suggested.icon} {catName(suggested)}
          {item.confidence != null ? ` (${Math.round(item.confidence * 100)}% ${t('confidence')})` : ''}
        </Text>
      )}
      {item.status === 'processing' && <Text style={{ color: th.sub, marginTop: 8 }}>{t('processing')}</Text>}
      {item.status === 'error' && <Text style={{ color: '#dc2626', marginTop: 8 }}>{item.error}</Text>}
      {item.dueDate && (
        <Text style={{ color: th.text, marginTop: 8, fontSize: 16 }}>
          ⏰ {dueLabel(item)}{item.dueTime ? '' : `  (${t('allDay')})`}
        </Text>
      )}

      {item.summary ? <><Text style={h}>{t('summary')}</Text><Text style={{ color: th.text }}>{item.summary}</Text></> : null}
      {item.text ? <><Text style={h}>{t('content')}</Text><Text selectable style={{ color: th.text, lineHeight: 22 }}>{item.text}</Text></> : null}
      {item.tags.length > 0 && <><Text style={h}>{t('tags')}</Text><Text style={{ color: th.text }}>{item.tags.map((x) => `#${x}`).join('  ')}</Text></>}

      {item.dueDate ? (
        <View style={{ marginTop: 14 }}>
          <Button secondary={!!item.completed} label={item.completed ? t('markUndone') : `✓ ${t('markDone')}`} onPress={() => setCompleted(item, !item.completed)} />
        </View>
      ) : null}

      <Text style={h}>{t('setDue')}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput style={input} placeholder={t('dateLabel')} placeholderTextColor={th.sub} value={date}
          onChangeText={setDate} autoCapitalize="none" keyboardType="numbers-and-punctuation" />
        <TextInput style={input} placeholder={t('timeLabel')} placeholderTextColor={th.sub} value={time}
          onChangeText={setTime} autoCapitalize="none" keyboardType="numbers-and-punctuation" />
      </View>
      <TextInput style={[...input, { flex: 0, marginTop: 8 }]} placeholder={t('endDateLabel')} placeholderTextColor={th.sub} value={endDate}
        onChangeText={setEndDate} autoCapitalize="none" keyboardType="numbers-and-punctuation" />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <View style={{ flex: 1 }}><Button label={t('saveDue')} onPress={saveDue} disabled={!date} /></View>
        {item.dueDate ? <Button secondary label={t('clearDue')} onPress={() => setDue(item, null, null)} /> : null}
      </View>

      <Text style={h}>{t('moveTo')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {categories.map((c) => (
          <Pressable key={c.id} onPress={() => moveItem(item, c.id)}
            style={{
              paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999,
              backgroundColor: c.id === item.category ? c.color : th.card,
            }}>
            <Text style={{ color: c.id === item.category ? '#fff' : th.text }}>{c.icon} {catName(c)}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ marginTop: 24 }}><Button secondary label={t('delete')} onPress={confirmDelete} /></View>
    </ScrollView>
  );
}
