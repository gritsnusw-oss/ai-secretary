import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, ViewStyle, useColorScheme } from 'react-native';
import { router, usePathname } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useArchive } from './data';
import { dueAt, localDateString } from './datetime';
import { TKey, useI18n } from './i18n';
import { Category, INBOX, Item } from './types';

/** Bottom padding for scrolling pages (leaves room for a host badge such as "Deploys by Netlify"). */
export const TAB_BAR_SPACE = 72;

export function useTheme() {
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    bg: dark ? '#0f1110' : '#f8f9f7',
    card: dark ? '#1a1d1b' : '#ffffff',
    field: dark ? '#242825' : '#f0f1ed',
    text: dark ? '#f3f5f2' : '#19191d',
    sub: dark ? '#a4a9a4' : '#625e66',
    border: dark ? '#2c312d' : '#e4e6e1',
    primary: dark ? '#b79bdc' : '#5c457c',
    hero: dark ? '#2a2236' : '#19191d',
    accent: '#ffb703',
    warnBg: dark ? '#3a2c0a' : '#fff4d6',
    warnInk: dark ? '#fcd34d' : '#8a5a00',
    danger: '#e5484d',
    shadow: {
      shadowColor: '#101828', shadowOpacity: dark ? 0.4 : 0.05, shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 }, elevation: 2,
    } as ViewStyle,
  };
}

/** A hex colour with transparency, for the soft tinted backgrounds. alpha is 0 to 1. */
export const tint = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;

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
    const first = item.dueTime ? `${day} ${item.dueTime}` : day;
    return item.dueEndDate && item.dueEndDate !== item.dueDate ? `${first} → ${item.dueEndDate}` : first;
  };
}

/** "in 3 h", "in 2 d" until a moment. */
export function useRelative() {
  const { t } = useI18n();
  return (at: Date): string => {
    const m = Math.round((at.getTime() - Date.now()) / 60000);
    if (m <= 0) return t('nowWord');
    if (m < 60) return t('inMin').replace('{n}', String(m));
    if (m < 1440) return t('inHr').replace('{n}', String(Math.round(m / 60)));
    return t('inDay').replace('{n}', String(Math.round(m / 1440)));
  };
}

const MENU: { path: string; label: TKey; emoji: string }[] = [
  { path: '/', label: 'home', emoji: '🏠' },
  { path: '/agenda', label: 'agenda', emoji: '📅' },
  { path: '/search', label: 'search', emoji: '🔎' },
  { path: '/settings', label: 'settings', emoji: '⚙️' },
];

function CircleButton({ onPress, children, label }: { onPress: () => void; children: React.ReactNode; label: string }) {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress} accessibilityLabel={label} accessibilityRole="button"
      style={({ pressed }) => [{
        width: 46, height: 46, borderRadius: 23, backgroundColor: th.card, alignItems: 'center',
        justifyContent: 'center', opacity: pressed ? 0.8 : 1, borderWidth: 1, borderColor: th.border,
      }, th.shadow]}
    >
      {children}
    </Pressable>
  );
}

/** Top row on every page: profile and Add on the left, a menu (Schedule, Search, Settings) on the right. */
export function TopBar() {
  const th = useTheme();
  const { t } = useI18n();
  const { nickname } = useArchive();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const go = (path: string) => { setOpen(false); router.navigate(path as never); };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pressable
          onPress={() => go('/')} accessibilityLabel={t('home')}
          style={{
            width: 46, height: 46, borderRadius: 23, backgroundColor: th.primary, alignItems: 'center',
            justifyContent: 'center', zIndex: 1, borderWidth: 2, borderColor: th.bg,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>{Array.from(nickname || '🙂')[0].toUpperCase()}</Text>
        </Pressable>
        <View style={{ marginLeft: -6 }}>
          <CircleButton label={t('add')} onPress={() => go('/add')}>
            <Svg width={20} height={20} viewBox="0 0 24 24" stroke={th.text} strokeWidth={2} strokeLinecap="round" fill="none">
              <Path d="M12 5v14M5 12h14" />
            </Svg>
          </CircleButton>
        </View>
      </View>
      <CircleButton label="Menu" onPress={() => setOpen(true)}>
        <Svg width={20} height={20} viewBox="0 0 24 24" stroke={th.text} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M4 7h16M4 12h16M4 17h16" />
        </Svg>
      </CircleButton>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' }} onPress={() => setOpen(false)}>
          <View style={[{
            position: 'absolute', top: 76, right: 20, width: 220, backgroundColor: th.card, borderRadius: 22, padding: 8,
          }, th.shadow]}>
            {MENU.map((m) => {
              const active = pathname === m.path;
              return (
                <Pressable
                  key={m.path} onPress={() => go(m.path)}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 14,
                    borderRadius: 16, backgroundColor: active ? tint(th.primary, 0.12) : 'transparent',
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
                  <Text style={{ color: active ? th.primary : th.text, fontWeight: '700', fontSize: 16 }}>{t(m.label)}</Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

/** Small coloured dot plus an uppercase label, e.g. "● PLANNER" (the Figma section label). */
export function DotLabel({ label, color }: { label: string; color?: string }) {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color ?? th.primary }} />
      <Text style={{ color: th.primary, fontWeight: '700', fontSize: 11, letterSpacing: 1.4 }}>{label.toUpperCase()}</Text>
    </View>
  );
}

/** Safe-area padding plus the top bar (profile, Add, menu) that opens every main page. */
export function PageTop({ children }: { children?: React.ReactNode }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 6, backgroundColor: th.bg }}>
      <TopBar />
      {children}
    </View>
  );
}

/** Top bar plus the large page title, used at the top of every main page. */
export function ScreenHeader({ title, kicker }: { title: string; kicker?: string }) {
  const th = useTheme();
  return (
    <PageTop>
      {kicker ? <Text style={{ color: th.sub, fontWeight: '600', fontSize: 13, marginBottom: 4 }}>{kicker}</Text> : null}
      <Text style={{ color: th.text, fontSize: 34, fontWeight: '700', letterSpacing: -1.4, lineHeight: 40 }}>{title}</Text>
    </PageTop>
  );
}

export function Chip({ label, color, strong }: { label: string; color: string; strong?: boolean }) {
  const th = useTheme();
  return (
    <View style={{ backgroundColor: strong ? tint('#ffb703', 0.3) : tint(color, 0.14), paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 }}>
      <Text style={{ color: strong ? th.text : color, fontSize: 11, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function ItemRow({ item, categories }: { item: Item; categories: Category[] }) {
  const th = useTheme();
  const { t } = useI18n();
  const catName = useCategoryName();
  const dueLabel = useDueLabel();
  const cat = categories.find((c) => c.id === item.category);
  const color = cat?.color ?? th.sub;
  const icon = item.type === 'pdf' ? '📕' : item.type === 'image' ? '🖼️' : '📝';
  const status =
    item.status === 'processing' ? t('processing') : item.status === 'error' ? t('error')
    : item.category === INBOX ? t('needsReview') : catName(cat);
  const due = dueLabel(item);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
      style={({ pressed }) => [s.row, { backgroundColor: th.card, borderWidth: 1, borderColor: th.border, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[s.iconBox, { backgroundColor: tint(color, 0.14) }]}><Text style={{ fontSize: 20 }}>{icon}</Text></View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[s.title, { color: th.text }]}>
          {item.title || item.text.slice(0, 60) || item.fileName || '…'}
        </Text>
        {(item.summary || item.text) ? (
          <Text numberOfLines={1} style={{ color: th.sub, marginTop: 2, fontSize: 13 }}>{item.summary || item.text.slice(0, 120)}</Text>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          <Chip label={status} color={color} />
          {due ? <Chip label={`⏰ ${due}`} color={th.text} strong /> : null}
        </View>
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
      style={({ pressed }) => [s.btn, secondary ? { backgroundColor: th.card, borderWidth: 1, borderColor: th.border } : { backgroundColor: th.hero }, { opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }]}
    >
      <Text style={{ color: secondary ? th.text : '#fff', fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 20, marginBottom: 10, alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700' },
  btn: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 100, alignItems: 'center' },
  input: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, borderWidth: 1, borderColor: '#e4e6e1' },
  h1: { fontSize: 24, fontWeight: '700' },
});
