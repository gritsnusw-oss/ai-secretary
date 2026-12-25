import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ActivityCard } from '../../components/ActivityCard';
import { useArchive } from '../../lib/data';
import { upcoming } from '../../lib/datetime';
import { useI18n } from '../../lib/i18n';
import { cardColors, toneFor } from '../../lib/palette';
import { INBOX } from '../../lib/types';
import { DotLabel, ItemRow, ScreenHeader, TAB_BAR_SPACE, useCategoryName, useTheme } from '../../lib/ui';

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
  const inbox = items.filter((i) => i.category === INBOX);
  const next = upcoming(items.filter((i) => !i.completed))[0];
  const nextIdx = categories.findIndex((c) => c.id === next?.category);
  const hour = new Date().getHours();
  const greeting = t(hour < 12 ? 'gMorning' : hour < 18 ? 'gAfternoon' : 'gEvening');
  const open = (id: string) => router.push({ pathname: '/category/[id]', params: { id } });

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}>
        <ScreenHeader title={nickname ? `${greeting}, ${nickname}` : greeting} kicker={dateLine(lang)} />
        <View style={{ paddingHorizontal: 20, paddingTop: 14, gap: 22 }}>
          {/* The next appointment, front and centre. */}
          <View style={{ gap: 12 }}>
            <DotLabel label={t('nextUp')} />
            {next ? (
              <ActivityCard item={next} category={categories[nextIdx]} tone={toneFor(categories[nextIdx], nextIdx)} />
            ) : (
              <View style={{ backgroundColor: th.card, borderRadius: 24, borderWidth: 1, borderColor: th.border, padding: 18, gap: 4 }}>
                <Text style={{ color: th.text, fontSize: 19, fontWeight: '700', letterSpacing: -0.5 }}>{t('noNext')}</Text>
                <Text style={{ color: th.sub }}>{t('noNextHint')}</Text>
              </View>
            )}
          </View>

          {inbox.length > 0 && (
            <Pressable onPress={() => open(INBOX)} style={{ backgroundColor: '#f6dfdc', borderWidth: 1, borderColor: '#d4a7a3', padding: 14, borderRadius: 20 }}>
              <Text style={{ fontWeight: '700', color: '#754743' }}>📥 {t('inbox')} ({inbox.length})</Text>
              <Text style={{ color: '#754743', marginTop: 2 }}>{t('inboxHint')}</Text>
            </Pressable>
          )}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {categories.map((c, idx) => {
              const n = items.filter((i) => i.category === c.id).length;
              const col = cardColors(toneFor(c, idx));
              return (
                <Pressable key={c.id} onPress={() => open(c.id)}
                  style={({ pressed }) => ({ width: '48%', flexGrow: 1, backgroundColor: col.bg, borderRadius: 24, padding: 14, gap: 12, opacity: pressed ? 0.85 : 1 })}>
                  <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: col.panel, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 22 }}>{c.icon}</Text>
                  </View>
                  <View>
                    <Text style={{ color: '#19191d', fontWeight: '700', fontSize: 17, letterSpacing: -0.4 }}>{catName(c)}</Text>
                    <Text style={{ color: col.sub, fontWeight: '600', fontSize: 12 }}>{n} {t('items')}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ color: th.text, fontWeight: '700', fontSize: 17, letterSpacing: -0.3 }}>{t('recent')}</Text>
            </View>
            {items.slice(0, 5).map((i) => <ItemRow key={i.id} item={i} categories={categories} />)}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
