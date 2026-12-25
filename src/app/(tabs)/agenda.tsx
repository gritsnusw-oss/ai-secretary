import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ActivityCard } from '../../components/ActivityCard';
import { SwipeRow } from '../../components/SwipeRow';
import { setCompleted, useArchive } from '../../lib/data';
import { localDateString } from '../../lib/datetime';
import { useI18n } from '../../lib/i18n';
import { toneFor } from '../../lib/palette';
import { Bucket, bucketOf, byDue, isoWeek, weekOf, weekRange, weekdayShort } from '../../lib/schedule';
import { DotLabel, PageTop, TAB_BAR_SPACE, useTheme } from '../../lib/ui';

// Status-tab colours from the Figma Schedule frames.
const TABS: { key: Bucket; label: 'tabActive' | 'tabPending' | 'tabCompleted'; bg: string; ink: string; border: string }[] = [
  { key: 'active', label: 'tabActive', bg: '#f8efce', ink: '#775618', border: '#d9c27a' },
  { key: 'pending', label: 'tabPending', bg: '#f6dfdc', ink: '#754743', border: '#d4a7a3' },
  { key: 'completed', label: 'tabCompleted', bg: '#e5f2ee', ink: '#305d52', border: '#9cc7bb' },
];

/** Schedule: dated activities in Active / Pending / Completed. Swipe a card right to finish it. */
export default function Schedule() {
  const th = useTheme();
  const { t, lang } = useI18n();
  const { items, categories } = useArchive();
  const [tab, setTab] = useState<Bucket>('pending');
  const [day, setDay] = useState<string | null>(null);
  const today = localDateString();
  const week = useMemo(() => weekOf(new Date()), []);

  const scheduled = useMemo(
    () => items.map((item) => ({ item, bucket: bucketOf(item, today) })).filter((x) => x.bucket),
    [items, today],
  );
  const count = (b: Bucket) => scheduled.filter((x) => x.bucket === b).length;

  const covers = (i: { dueDate?: string | null; dueEndDate?: string | null }, d: string) =>
    !!i.dueDate && i.dueDate <= d && d <= (i.dueEndDate || i.dueDate);
  const busyDays = new Set(week.filter((d) => scheduled.some((x) => x.bucket !== 'completed' && covers(x.item, d.date))).map((d) => d.date));

  let list = scheduled.filter((x) => x.bucket === tab).map((x) => x.item);
  if (day) list = list.filter((i) => covers(i, day));
  list = tab === 'completed'
    ? list.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
    : list.sort(byDue);

  const cur = TABS.find((x) => x.key === tab)!;
  const heading = tab === 'active' ? t('inProgress') : tab === 'pending' ? t('comingUp') : t('finishedHead');
  const empty = tab === 'active' ? t('emptyActive') : tab === 'pending' ? t('emptyPending') : t('emptyCompleted');

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }} keyboardShouldPersistTaps="handled">
        <PageTop>
          <View style={{ gap: 5 }}>
            <DotLabel label={t('plannerLabel')} />
            <Text style={{ color: th.text, fontSize: 36, lineHeight: 44, fontWeight: '700', letterSpacing: -1.6 }}>{t('scheduleTitle')}</Text>
            <Text style={{ color: th.sub, fontSize: 14, lineHeight: 21 }}>{t('scheduleSub')}</Text>
          </View>
        </PageTop>

        <View style={{ paddingHorizontal: 20, gap: 22, paddingTop: 16 }}>
          {/* Status tabs */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {TABS.map((x) => {
              const on = x.key === tab;
              return (
                <Pressable
                  key={x.key} onPress={() => setTab(x.key)}
                  style={{
                    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12,
                    paddingHorizontal: 7, borderRadius: 100, backgroundColor: x.bg, borderWidth: 1, borderColor: on ? x.border : 'transparent',
                  }}
                >
                  <Text numberOfLines={1} style={{ color: '#19191d', fontSize: 12, fontWeight: on ? '700' : '600', flexShrink: 1 }}>{t(x.label)}</Text>
                  <View style={{ backgroundColor: on ? '#fffdf7' : '#ffffff', borderRadius: 100, paddingHorizontal: 5, paddingVertical: 2 }}>
                    <Text style={{ color: x.ink, fontSize: 10, fontWeight: '700', lineHeight: 14 }}>{count(x.key)}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Week overview */}
          <View style={{ backgroundColor: th.card, borderRadius: 20, borderWidth: 1, borderColor: th.border, paddingHorizontal: 11, paddingVertical: 13, gap: 9 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: th.text, fontWeight: '700', fontSize: 14 }}>{weekRange(week, lang)}</Text>
              <Text style={{ color: th.sub, fontWeight: '700', fontSize: 10, letterSpacing: 0.9 }}>{t('weekWord').replace('{n}', String(isoWeek(new Date())))}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 3 }}>
              {week.map((d) => {
                const busy = busyDays.has(d.date);
                const sel = day === d.date;
                return (
                  <Pressable
                    key={d.date} onPress={() => setDay(sel ? null : d.date)}
                    style={{
                      flex: 1, alignItems: 'center', gap: 1, paddingVertical: 5, borderRadius: 10,
                      backgroundColor: sel ? th.hero : busy ? '#f6dfdc' : 'transparent',
                      borderWidth: 1, borderColor: d.date === today && !sel ? th.text : 'transparent',
                    }}
                  >
                    <Text style={{ color: sel ? '#fff' : busy ? '#754743' : th.sub, fontWeight: '500', fontSize: 10, lineHeight: 14 }}>{weekdayShort(d.wd, lang)}</Text>
                    <Text style={{ color: sel ? '#fff' : th.text, fontWeight: busy || sel ? '700' : '500', fontSize: 14, lineHeight: 18 }}>{d.wd.getDate()}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Activities */}
          <View style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: th.text, fontWeight: '700', fontSize: 17, letterSpacing: -0.3 }}>{heading}</Text>
              <Text style={{ color: th.sub, fontWeight: '500', fontSize: 12 }}>{t('nActivities').replace('{n}', String(list.length))}</Text>
            </View>
            {list.length > 0 && <Text style={{ color: th.sub, fontSize: 12, marginTop: -6 }}>{tab === 'completed' ? t('swipeHintBack') : t('swipeHint')}</Text>}
            {list.length === 0 ? (
              <Text style={{ color: th.sub, textAlign: 'center', paddingVertical: 36, lineHeight: 22 }}>{empty}</Text>
            ) : list.map((item) => {
              const cat = categories.find((c) => c.id === item.category);
              return (
                <SwipeRow
                  key={item.id}
                  label={tab === 'completed' ? t('swipeBack') : t('swipeDone')}
                  color={tab === 'completed' ? cur.bg : '#95f888'}
                  onSwipe={() => setCompleted(item, tab !== 'completed')}
                >
                  <ActivityCard item={item} category={cat} tone={toneFor(cat, categories.findIndex((c) => c.id === item.category))} />
                </SwipeRow>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: th.sub, fontWeight: '500', fontSize: 11 }}>{t('footLocal')}</Text>
            <Text style={{ color: th.sub, fontWeight: '700', fontSize: 10, letterSpacing: 0.9 }}>{t('footWeekly')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
