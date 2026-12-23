import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { signOut } from '@firebase/auth';
import { auth } from '../../lib/firebase';
import { CUSTOM_COLORS } from '../../lib/categories';
import { addCategory, removeCategory, saveNickname, useArchive } from '../../lib/data';
import { TKey, useI18n } from '../../lib/i18n';
import { confirmAction } from '../../lib/dialog';
import { ensurePermission, notificationsBlocked, remindersSupported } from '../../lib/notifications';
import { LEAD_OPTIONS, usePrefs } from '../../lib/prefs';
import { Button, ScreenHeader, TAB_BAR_SPACE, s, useCategoryName, useTheme } from '../../lib/ui';

const ICONS = ['📚', '🏠', '🚗', '✈️', '🎓', '🛒', '🐶', '🏋️'];
const LEAD_LABEL: Record<number, TKey> = { 0: 'atTime', 30: 'min30', 60: 'hour1', 180: 'hour3', 1440: 'day1' };

export default function Settings() {
  const th = useTheme();
  const { t, lang, setLang } = useI18n();
  const { categories, items, nickname } = useArchive();
  const [nick, setNick] = useState('');
  useEffect(() => setNick(nickname), [nickname]);
  const catName = useCategoryName();
  const [name, setName] = useState('');
  const [prefs, setPrefs] = usePrefs();
  const [blocked, setBlocked] = useState(false);

  // Tell the user when the phone itself has notifications turned off for this app.
  useEffect(() => {
    if (prefs.remindersOn) notificationsBlocked().then(setBlocked);
  }, [prefs.remindersOn]);

  async function toggleReminders(on: boolean) {
    setPrefs({ remindersOn: on });
    if (on) setBlocked(!(await ensurePermission()));
  }
  const toggleLead = (m: number) => {
    const has = prefs.leads.includes(m);
    setPrefs({ leads: has ? prefs.leads.filter((x) => x !== m) : [...prefs.leads, m].sort((a, b) => a - b) });
  };

  async function add() {
    const n = categories.length;
    await addCategory(name, ICONS[n % ICONS.length], CUSTOM_COLORS[n % CUSTOM_COLORS.length]);
    setName('');
  }
  const confirmRemove = (id: string) =>
    confirmAction(t('confirmDelete'), () => removeCategory(id, items.filter((i) => i.category === id)),
      { ok: t('delete'), cancel: t('cancel') });

  const label = [s.title, { color: th.text }];
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
    <ScreenHeader title={t('settings')} />
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_SPACE, gap: 14 }} keyboardShouldPersistTaps="handled">
      <Text style={label}>{t('nicknameLabel')}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput style={[s.input, { color: th.text, backgroundColor: th.card, flex: 1 }, th.shadow]} value={nick} maxLength={30}
          onChangeText={setNick} placeholder={t('nicknamePh')} placeholderTextColor={th.sub} />
        <Button label={t('save')} onPress={() => saveNickname(nick)} disabled={!nick.trim() || nick.trim() === nickname} />
      </View>

      <Text style={label}>{t('language')}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {(['en', 'th'] as const).map((l) => (
          <Button key={l} secondary={lang !== l} label={l === 'en' ? 'English' : 'ไทย'} onPress={() => setLang(l)} />
        ))}
      </View>

      {remindersSupported ? (
        <>
        <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: th.card, borderRadius: 18, padding: 14 }, th.shadow]}>
          <View style={{ flex: 1 }}>
            <Text style={label}>{t('reminders')}</Text>
            <Text style={{ color: th.sub }}>{t('remindersHint')}</Text>
          </View>
          <Switch value={prefs.remindersOn} onValueChange={toggleReminders} />
        </View>
        {prefs.remindersOn && blocked && <Text style={{ color: '#dc2626' }}>{t('notifOff')}</Text>}
        {prefs.remindersOn && (
          <>
            <Text style={{ color: th.sub, fontWeight: '600' }}>{t('remindMe')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {LEAD_OPTIONS.map((m) => {
                const on = prefs.leads.includes(m);
                return (
                  <Pressable key={m} onPress={() => toggleLead(m)}
                    style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: on ? th.primary : th.card }}>
                    <Text style={{ color: on ? '#fff' : th.text }}>{t(LEAD_LABEL[m])}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        </>
      ) : (
        <View style={[{ backgroundColor: th.card, borderRadius: 18, padding: 14 }, th.shadow]}>
          <Text style={label}>{t('reminders')}</Text>
          <Text style={{ color: th.sub, marginTop: 4 }}>{t('webNoReminders')}</Text>
        </View>
      )}

      <Text style={label}>{t('myCategories')}</Text>
      {categories.map((c) => (
        <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 20 }}>{c.icon}</Text>
          <Text style={{ flex: 1, color: th.text }}>{catName(c)}</Text>
          {!c.key && <Pressable onPress={() => confirmRemove(c.id)}><Text style={{ color: '#dc2626' }}>{t('delete')}</Text></Pressable>}
        </View>
      ))}
      <TextInput style={[s.input, { color: th.text, backgroundColor: th.card }, th.shadow]}
        placeholder={t('categoryName')} placeholderTextColor={th.sub} value={name} onChangeText={setName} />
      <Button label={t('addCategory')} onPress={add} disabled={!name.trim()} />

      <Text style={{ color: th.sub, marginTop: 12 }}>{auth.currentUser?.email}</Text>
      <Button secondary label={t('signOut')} onPress={() => signOut(auth)} />
    </ScrollView>
    </View>
  );
}
