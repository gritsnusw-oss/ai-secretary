import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useArchive } from '../../lib/data';
import { dueAt, upcoming } from '../../lib/datetime';
import { useI18n } from '../../lib/i18n';
import { INBOX } from '../../lib/types';
import { ItemRow, ScreenHeader, TAB_BAR_SPACE, tint, useCategoryName, useDueLabel, useRelative, useTheme } from '../../lib/ui';

function dateLine(lang: string): string {
  try {
    return new Date().toLocaleDateString(lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
  } catch {
    return new Date().toDateString();
  }
}

export default function Home() {
  const th = useTheme();
  const { t, lang } = useI18n();
  const { items, categories, loading, nickname } = useArchive();
  const catName = useCategoryName();
  const dueLabel = useDueLabel();
  const rel = useRelative();
  const inbox = items.filter((i) => i.category === INBOX);
  const next = upcoming(items)[0];
  const nextCat = categories.find((c) => c.id === next?.category);
  const hour = new Date().getHours();
  const greeting = t(hour < 12 ? 'gMorning' : hour < 18 ? 'gAfternoon' : 'gEvening');
  const open = (id: string) => router.push({ pathname: '/category/[id]', params: { id } });

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScreenHeader title={nickname ? `${greeting}, ${nickname}` : greeting} kicker={dateLine(lang)} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_SPACE }}>
        {/* The next appointment, front and centre. */}
        <Pressable
          disabled={!next}
          onPress={() => next && router.push({ pathname: '/item/[id]', params: { id: next.id } })}
          style={[{ backgroundColor: next ? th.hero : th.card, borderRadius: 24, padding: 18, marginBottom: 16 }, th.shadow]}
        >
          <Text style={{ color: next ? 'rgba(255,255,255,0.7)' : th.sub, fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' }}>
            {t('nextUp')}
          </Text>
          <Text style={{ color: next ? '#fff' : th.text, fontSize: 19, fontWeight: '800', marginTop: 6, marginBottom: next ? 12 : 4 }}>
            {next ? next.title : t('noNext')}
          </Text>
          {next ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Text style={{ backgroundColor: th.accent, color: '#1a1300', fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' }}>
                ⏰ {dueLabel(next)}
              </Text>
              <Text style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' }}>
                {rel(dueAt(next)!)}
              </Text>
              {nextCat ? (
                <Text style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' }}>
                  {nextCat.icon} {catName(nextCat)}
                </Text>
              ) : null}
            </View>
          ) : <Text style={{ color: th.sub }}>{t('noNextHint')}</Text>}
        </Pressable>

        {inbox.length > 0 && (
          <Pressable onPress={() => open(INBOX)} style={{ backgroundColor: th.warnBg, padding: 14, borderRadius: 18, marginBottom: 16 }}>
            <Text style={{ fontWeight: '800', color: th.warnInk }}>📥 {t('inbox')} ({inbox.length})</Text>
            <Text style={{ color: th.warnInk, marginTop: 2 }}>{t('inboxHint')}</Text>
          </Pressable>
        )}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {categories.map((c) => {
            const n = items.filter((i) => i.category === c.id).length;
            return (
              <Pressable key={c.id} onPress={() => open(c.id)}
                style={({ pressed }) => ({ width: '48%', flexGrow: 1, backgroundColor: tint(c.color, th.dark ? 0.18 : 0.11), borderRadius: 20, padding: 12, gap: 10, opacity: pressed ? 0.85 : 1 })}>
                <View style={[{ width: 40, height: 40, borderRadius: 13, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center' }, th.shadow]}>
                  <Text style={{ fontSize: 22 }}>{c.icon}</Text>
                </View>
                <View>
                  <Text style={{ color: th.text, fontWeight: '800', fontSize: 15 }}>{catName(c)}</Text>
                  <Text style={{ color: c.color, fontWeight: '700', fontSize: 13 }}>{n} {t('items')}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={{ color: th.sub, fontWeight: '700', fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 22, marginBottom: 10, marginLeft: 4 }}>
          {t('recent')}
        </Text>
        {items.slice(0, 5).map((i) => <ItemRow key={i.id} item={i} categories={categories} />)}
      </ScrollView>
    </View>
  );
}
