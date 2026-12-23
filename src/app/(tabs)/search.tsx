import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../lib/firebase';
import { useArchive } from '../../lib/data';
import { AI_ENABLED } from '../../lib/config';
import { useI18n } from '../../lib/i18n';
import { searchItems } from '../../lib/search';
import { Button, ItemRow, ScreenHeader, TAB_BAR_SPACE, tint, s, useTheme } from '../../lib/ui';

type Mode = 'search' | 'ask';
interface Answer { answer: string; sources: string[] }

export default function Search() {
  const th = useTheme();
  const { t, lang } = useI18n();
  const { items, categories } = useArchive();
  const [mode, setMode] = useState<Mode>('search');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Answer | null>(null);
  const [err, setErr] = useState('');

  async function ask() {
    setBusy(true); setErr(''); setRes(null);
    try {
      const call = httpsCallable<{ question: string; lang: string; today: string }, Answer>(functions, 'askArchive');
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      setRes((await call({ question: q, lang, today })).data);
    } catch (e: any) {
      setErr(e?.message ?? t('error'));
    } finally {
      setBusy(false);
    }
  }

  const input = [s.input, { color: th.text, backgroundColor: th.card }, th.shadow];
  const hits = mode === 'search' ? searchItems(items, q) : [];
  const sources = (res?.sources ?? []).map((id) => items.find((i) => i.id === id)).filter(Boolean);
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
    <ScreenHeader title={t('search')} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_SPACE, gap: 12 }} keyboardShouldPersistTaps="handled">
      {AI_ENABLED && <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['search', 'ask'] as const).map((m) => (
          <Pressable key={m} onPress={() => setMode(m)}
            style={{ backgroundColor: mode === m ? th.primary : th.card, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}>
            <Text style={{ fontWeight: '700', color: mode === m ? '#fff' : th.text }}>{m === 'search' ? t('searchTab') : `✨ ${t('askTab')}`}</Text>
          </Pressable>
        ))}
      </View>}
      <TextInput style={[...input, mode === 'ask' ? { minHeight: 80, textAlignVertical: 'top' } : null]}
        multiline={mode === 'ask'} placeholder={mode === 'search' ? t('searchPlaceholder') : t('askPlaceholder')}
        placeholderTextColor={th.sub} value={q} onChangeText={setQ} autoCapitalize="none" />
      {mode === 'ask' && <Button label={busy ? t('asking') : t('ask')} onPress={ask} disabled={busy || !q.trim()} />}
      {hits.map((i) => <ItemRow key={i.id} item={i} categories={categories} />)}
      {err !== '' && <Text style={{ color: '#dc2626' }}>{err}</Text>}
      {res && (
        <View style={{ gap: 8 }}>
          <View style={[{ backgroundColor: th.card, borderRadius: 18, padding: 16 }, th.shadow]}>
            <Text style={{ color: th.sub, fontWeight: '600', marginBottom: 4 }}>{t('answer')}</Text>
            <Text style={{ color: th.text, fontSize: 16, lineHeight: 22 }}>{res.answer}</Text>
          </View>
          {sources.length > 0 && <Text style={{ color: th.sub, fontWeight: '600' }}>{t('sources')}</Text>}
          {sources.map((i) => <ItemRow key={i!.id} item={i!} categories={categories} />)}
        </View>
      )}
    </ScrollView>
    </View>
  );
}
