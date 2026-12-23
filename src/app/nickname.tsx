import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { saveNickname } from '../lib/data';
import { notify } from '../lib/dialog';
import { useI18n } from '../lib/i18n';

const SERIF = Platform.select({ web: "Lora, 'Noto Serif Thai', Georgia, serif", ios: 'Georgia', default: 'serif' });

/** Shown once after sign-up: the user picks the name the app greets them with. */
export default function Nickname() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = name.trim().length > 0 && !busy;

  async function submit() {
    if (!ready) return;
    setBusy(true);
    try {
      await saveNickname(name); // the guard in _layout then moves on to Home
    } catch {
      notify(t('authError'));
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#f8f6f0' }}>
      <View style={{ backgroundColor: '#211a3d', paddingTop: insets.top + 56, paddingBottom: 40, paddingHorizontal: 28 }}>
        <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: '#b9f23c', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24 }}>👋</Text>
        </View>
        <Text style={{ color: '#fff', fontFamily: SERIF, fontSize: 32, lineHeight: 40, marginTop: 24 }}>{t('nicknameTitle')}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 15, marginTop: 8 }}>{t('nicknameSub')}</Text>
      </View>
      <View style={{ padding: 28, gap: 18, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        <TextInput
          autoFocus value={name} onChangeText={setName} maxLength={30} placeholder={t('nicknamePh')} placeholderTextColor="#9a96ab"
          onSubmitEditing={submit} returnKeyType="done"
          style={[{
            height: 56, borderRadius: 16, borderWidth: 1, borderColor: '#e2dde8', backgroundColor: '#fff',
            paddingHorizontal: 18, fontSize: 18, color: '#1c1730',
          }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]}
        />
        <Pressable
          onPress={submit} disabled={!ready}
          style={{ height: 56, borderRadius: 18, backgroundColor: '#211a3d', alignItems: 'center', justifyContent: 'center', opacity: ready ? 1 : 0.45 }}
        >
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{t('continueBtn')}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
