import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '../lib/i18n';
import { Category, Item } from '../lib/types';
import { cardColors, toneFor } from '../lib/palette';
import { dayPill, shortDay } from '../lib/schedule';
import { localDateString } from '../lib/datetime';
import { useCategoryName } from '../lib/ui';

/**
 * Activity card from the Figma "Schedule" frames: a pastel card, or the photo version
 * (image notes show their picture) with a frosted details panel on top.
 * `compact` is the narrow card used in the two-column Searching grid.
 */
export function ActivityCard({ item, category, tone, compact, hideAction }: {
  item: Item; category?: Category; tone?: string; compact?: boolean; hideAction?: boolean;
}) {
  const { t, lang } = useI18n();
  const catName = useCategoryName();
  const c = cardColors(tone ?? toneFor(category));
  const photo = item.type === 'image' && !!item.fileUrl;
  const date = item.dueDate ?? localDateString(new Date(item.createdAt));
  const title = item.title || item.text.slice(0, 40) || item.fileName || '…';
  const subtitle = (item.summary && item.summary !== item.title ? item.summary : '') || (category ? catName(category) : '');
  const time = item.dueTime ?? (item.dueDate ? t('allDayShort') : '');
  const range = item.dueEndDate && item.dueEndDate !== item.dueDate ? `${shortDay(date, lang)} → ${shortDay(item.dueEndDate, lang)}` : '';
  const open = () => router.push({ pathname: '/item/[id]', params: { id: item.id } });

  const datePill = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: photo ? c.panel : 'transparent', borderRadius: 100, paddingHorizontal: photo ? 9 : 0, paddingVertical: photo ? 4 : 0, flexShrink: 1 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: photo ? '#16171f' : c.sub }} />
      <Text numberOfLines={1} style={{ color: photo ? c.ink : c.sub, fontWeight: '700', fontSize: 11, letterSpacing: 0.55 }}>{dayPill(date, lang)}</Text>
    </View>
  );
  const catPill = category ? (
    <View style={{ backgroundColor: photo ? mixPanel(c.panel) : c.pill, borderRadius: 100, paddingHorizontal: 9, paddingVertical: 4, flexShrink: 0 }}>
      <Text numberOfLines={1} style={{ color: photo ? c.ink : c.sub, fontWeight: '600', fontSize: 11 }}>{catName(category)}</Text>
    </View>
  ) : null;

  const timeBlock = (
    <View style={{ flexShrink: 1 }}>
      <Text style={{ color: c.ink, fontWeight: '700', fontSize: compact ? 13 : 14, lineHeight: 18 }}>{time || '—'}</Text>
      {range ? <Text numberOfLines={1} style={{ color: photo ? '#40424f' : c.sub, fontWeight: '500', fontSize: 11, lineHeight: 15 }}>{range}</Text> : null}
    </View>
  );
  const action = hideAction ? null : (
    <Pressable onPress={open} style={{ backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 14 }}>
      <Text style={{ color: '#19191d', fontWeight: '700', fontSize: 11 }}>{t('viewBtn')}</Text>
    </Pressable>
  );

  const heading = (
    <View style={{ gap: 2 }}>
      <Text numberOfLines={2} style={{ color: photo ? '#16171f' : '#19191d', fontWeight: '700', fontSize: compact ? 21 : photo ? 24 : 28, lineHeight: compact ? 26 : photo ? 28 : 34, letterSpacing: -1 }}>{title}</Text>
      {subtitle ? <Text numberOfLines={1} style={{ color: photo ? '#40424f' : c.sub, fontWeight: '500', fontSize: 13, lineHeight: 18 }}>{subtitle}</Text> : null}
    </View>
  );

  if (photo) {
    return (
      <Pressable onPress={open} style={{ backgroundColor: c.bg, borderRadius: 24, overflow: 'hidden', minHeight: compact ? 190 : 212, justifyContent: 'space-between', paddingTop: 10, paddingBottom: 8, paddingHorizontal: 8 }}>
        <Image source={{ uri: item.fileUrl }} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, paddingHorizontal: 2 }}>
          {datePill}{catPill}
        </View>
        <View style={{ backgroundColor: `${c.panel}f7`, borderRadius: 17, paddingTop: 8, paddingBottom: 6, paddingHorizontal: 10, gap: 4, marginTop: compact ? 70 : 84 }}>
          {heading}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
            {timeBlock}{compact ? null : action}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={open} style={{ backgroundColor: c.bg, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 17, gap: 11, minHeight: compact ? 190 : undefined }}>
      <View style={{ flexDirection: compact ? 'column' : 'row', alignItems: compact ? 'flex-start' : 'center', justifyContent: 'space-between', gap: 6 }}>
        {datePill}{catPill}
      </View>
      {heading}
      <View style={{ backgroundColor: c.panel, borderRadius: 15, paddingHorizontal: 9, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        {timeBlock}{compact ? null : action}
      </View>
    </Pressable>
  );
}

/** The category pill on a photo sits on a near-white chip. */
const mixPanel = (panel: string) => `${panel}f2`;
