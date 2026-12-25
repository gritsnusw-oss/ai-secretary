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
import { Button, DotLabel, ScreenHeader, TAB_BAR_SPACE, s, useCategoryName, useTheme } from '../../lib/ui';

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

  const card = { backgroundColor: th.card, borderRadius: 24, borderWidth: 1, borderColor: th.border, padding: 16, gap: 12 } as const;
  const pill = (on: boolean) => ({
    paddingVertical: 9, paddingHorizontal: 16, borderRadius: 100, borderWidth: 1,
    backgroundColor: on ? th.hero : th.card, borderColor: on ? th.hero : th.border,
  });
  const input = [s.input, { color: th.text, backgroundColor: th.field, borderColor: th.border }];
  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
    <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }} keyboardShouldPersistTaps="handled">
    <ScreenHeader title={t('settings')} />
    <View style={{ padding: 20, gap: 16 }}>
      <View style={card}>
        <DotLabel label={t('nicknameLabel')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput style={[...input, { flex: 1 }]} value={nick} maxLength={30}
            onChangeText={setNick} placeholder={t('nicknamePh')} placeholderTextColor={th.sub} />
          <Button label={t('save')} onPress={() => saveNickname(nick)} disabled={!nick.trim() || nick.trim() === nickname} />
        </View>
      </View>

      <View style={card}>
        <DotLabel label={t('language')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['en', 'th'] as const).map((l) => (
            <Pressable key={l} onPress={() => setLang(l)} style={pill(lang === l)}>
              <Text style={{ fontWeight: '700', color: lang === l ? '#fff' : th.text }}>{l === 'en' ? 'English' : 'ไทย'}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={card}>
        <DotLabel label={t('reminders')} />
        {remindersSupported ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <Text style={{ color: th.sub, flex: 1 }}>{t('remindersHint')}</Text>
              <Switch value={prefs.remindersOn} onValueChange={toggleReminders} />
            </View>
            {prefs.remindersOn && blocked && <Text style={{ color: '#dc2626' }}>{t('notifOff')}</Text>}
            {prefs.remindersOn && (
              <>
                <Text style={{ color: th.text, fontWeight: '700' }}>{t('remindMe')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {LEAD_OPTIONS.map((m) => {
                    const on = prefs.leads.includes(m);
                    return (
                      <Pressable key={m} onPress={() => toggleLead(m)} style={pill(on)}>
                        <Text style={{ color: on ? '#fff' : th.text, fontWeight: '600' }}>{t(LEAD_LABEL[m])}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </>
        ) : (
          <Text style={{ color: th.sub }}>{t('webNoReminders')}</Text>
        )}
      </View>

      <View style={card}>
        <DotLabel label={t('myCategories')} />
        {categories.map((c) => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 20 }}>{c.icon}</Text>
            <Text style={{ flex: 1, color: th.text, fontWeight: '500' }}>{catName(c)}</Text>
            {!c.key && <Pressable onPress={() => confirmRemove(c.id)}><Text style={{ color: '#dc2626', fontWeight: '600' }}>{t('delete')}</Text></Pressable>}
          </View>
        ))}
        <TextInput style={input} placeholder={t('categoryName')} placeholderTextColor={th.sub} value={name} onChangeText={setName} />
        <Button label={t('addCategory')} onPress={add} disabled={!name.trim()} />
      </View>

      <View style={card}>
        <Text style={{ color: th.sub }}>{auth.currentUser?.email}</Text>
        <Button secondary label={t('signOut')} onPress={() => signOut(auth)} />
      </View>
    </View>
    </ScrollView>
    </View>
  );
}
