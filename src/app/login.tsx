import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from '@firebase/auth';
import { auth } from '../lib/firebase';
import { notify } from '../lib/dialog';
import { useI18n } from '../lib/i18n';
import { Button, s, useTheme } from '../lib/ui';

export default function Login() {
  const th = useTheme();
  const { t, lang, setLang } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const fn = signup ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await fn(auth, email.trim(), password);
    } catch {
      notify(t('authError'));
    } finally {
      setBusy(false);
    }
  }
  const input = [s.input, { color: th.text, backgroundColor: th.card }, th.shadow];
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: th.bg, justifyContent: 'center', padding: 24, gap: 12 }}>
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <View style={[{ width: 72, height: 72, borderRadius: 24, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }, th.shadow]}>
          <Text style={{ fontSize: 34 }}>🗂️</Text>
        </View>
        <Text style={{ color: th.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 }}>{t('appName')}</Text>
      </View>
      <TextInput style={input} placeholder={t('email')} placeholderTextColor={th.sub} autoCapitalize="none"
        keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={input} placeholder={t('password')} placeholderTextColor={th.sub} secureTextEntry
        value={password} onChangeText={setPassword} />
      <Button label={signup ? t('signUp') : t('signIn')} onPress={submit} disabled={busy || !email || password.length < 6} />
      <Pressable onPress={() => setSignup(!signup)}>
        <Text style={{ color: th.primary, textAlign: 'center' }}>{signup ? t('haveAccount') : t('noAccount')}</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 }}>
        {(['en', 'th'] as const).map((l) => (
          <Pressable key={l} onPress={() => setLang(l)}>
            <Text style={{ color: lang === l ? th.primary : th.sub, fontWeight: '600' }}>{l === 'en' ? 'English' : 'ไทย'}</Text>
          </Pressable>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}
