import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword,
} from '@firebase/auth';
import { auth } from '../lib/firebase';
import { notify } from '../lib/dialog';
import { useI18n } from '../lib/i18n';

// Palette from the Figma "Log in" screen.
const C = {
  navy: '#211a3d',
  lime: '#b9f23c',
  cream: '#f8f6f0',
  ink: '#1c1730',
  sub: '#6b6880',
  border: '#e2dde8',
  link: '#4b3a8a',
  white: '#ffffff',
};
const SERIF = Platform.select({
  web: "Lora, 'Noto Serif Thai', Georgia, serif",
  ios: 'Georgia',
  default: 'serif',
});

const stroke = { fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function LogoIcon({ size = 22, color = C.navy }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...stroke}>
      <Rect x="3.5" y="5" width="17" height="15" rx="3" />
      <Path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
    </Svg>
  );
}
function MailIcon({ color = C.sub }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" stroke={color} {...stroke}>
      <Rect x="3" y="5" width="18" height="14" rx="3" />
      <Path d="M3.5 7.5l8.5 6 8.5-6" />
    </Svg>
  );
}
function LockIcon({ color = C.sub }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" stroke={color} {...stroke}>
      <Rect x="5" y="11" width="14" height="9" rx="2.5" />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
    </Svg>
  );
}
function EyeIcon({ off, color = C.sub }: { off: boolean; color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" stroke={color} {...stroke}>
      <Path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
      <Circle cx="12" cy="12" r="3" />
      {off ? <Path d="M4 4l16 16" /> : null}
    </Svg>
  );
}
function ClockIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" stroke={C.navy} {...stroke} strokeWidth={2.4}>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 2" />
    </Svg>
  );
}
function ArrowIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" stroke={C.lime} {...stroke} strokeWidth={2}>
      <Path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

function Hero() {
  const { t, lang } = useI18n();
  const insets = useSafeAreaInsets();
  const days = [
    { d: 'M', n: 12 }, { d: 'T', n: 13 }, { d: 'W', n: 14, on: true }, { d: 'T', n: 15 }, { d: 'F', n: 16 },
  ];
  return (
    <View style={{ backgroundColor: C.navy, paddingTop: insets.top + 24, paddingHorizontal: 28, paddingBottom: 36, overflow: 'hidden' }}>
      {[260, 190, 120].map((d) => (
        <View key={d} pointerEvents="none" style={{
          position: 'absolute', right: -d / 4, top: 70, width: d, height: d, borderRadius: d / 2,
          borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        }} />
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' }}>
          <LogoIcon />
        </View>
        <Text style={{ color: C.white, fontSize: 20, fontWeight: '700', letterSpacing: -0.2 }}>Mr.Secretary</Text>
      </View>

      <View style={{ marginTop: 40, minHeight: 150 }}>
        <View style={{ maxWidth: '64%' }}>
          <Text style={{ color: C.white, fontFamily: SERIF, fontSize: 27, lineHeight: 35 }}>{t('heroTitle1')}</Text>
          <Text style={{ color: C.lime, fontFamily: SERIF, fontSize: 27, lineHeight: 35, fontStyle: lang === 'en' ? 'italic' : 'normal' }}>
            {t('heroTitle2')}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 14, lineHeight: 20, marginTop: 14, maxWidth: 165 }}>
            {t('heroSub')}
          </Text>
        </View>

        <View pointerEvents="none" style={{ position: 'absolute', right: -14, top: 2, width: 136 }}>
          <View style={{ position: 'absolute', left: 10, top: 8, right: -10, height: 112, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.07)' }} />
          <View style={{ borderRadius: 18, backgroundColor: '#352c59', padding: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Svg width={13} height={13} viewBox="0 0 24 24" stroke={C.lime} {...stroke} strokeWidth={2.2}>
                <Rect x="3.5" y="5" width="17" height="15" rx="3" />
                <Path d="M3.5 10h17M8 3v4M16 3v4" />
              </Svg>
              <Text style={{ color: C.white, fontSize: 10, fontWeight: '700', letterSpacing: 0.8 }}>{t('thisWeek')}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
              {days.map((x) => (
                <Text key={x.d + x.n} style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, width: 22, textAlign: 'center' }}>{x.d}</Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              {days.map((x) => (
                <View key={x.n} style={{
                  width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: x.on ? C.lime : 'transparent',
                }}>
                  <Text style={{ color: x.on ? C.navy : C.white, fontSize: 11, fontWeight: x.on ? '800' : '500' }}>{x.n}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{
            marginTop: 10, marginLeft: 4, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center',
            gap: 6, backgroundColor: C.lime, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8,
          }}>
            <ClockIcon />
            <Text style={{ color: C.navy, fontWeight: '700', fontSize: 12 }}>{t('focusTime')}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function Field({ label, icon, right, ...props }: {
  label: string; icon: React.ReactNode; right?: React.ReactNode;
} & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: C.ink, fontSize: 14, fontWeight: '700' }}>{label}</Text>
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, height: 54, paddingHorizontal: 16,
        backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border,
      }}>
        <View style={{ width: 22, alignItems: 'center', flexShrink: 0 }}>{icon}</View>
        <TextInput
          {...props}
          placeholderTextColor="#9a96ab"
          style={[{ flex: 1, minWidth: 0, color: C.ink, fontSize: 16, height: '100%' }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null]}
        />
        {right ? <View style={{ flexShrink: 0 }}>{right}</View> : null}
      </View>
    </View>
  );
}

export default function Login() {
  const { t, lang, setLang } = useI18n();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);

  const ready = !!email.trim() && password.length >= 6 && !busy;

  async function submit() {
    if (!ready) return;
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

  async function reset() {
    if (!email.trim()) return notify(t('resetNeedEmail'));
    try {
      await sendPasswordResetEmail(auth, email.trim());
      notify(t('resetSent'));
    } catch {
      notify(t('authError'));
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.cream }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%', maxWidth: 480, flexGrow: 1, backgroundColor: C.cream }}>
          <Hero />
          <View style={{ flex: 1, paddingHorizontal: 28, paddingTop: 30, paddingBottom: insets.bottom + 24, gap: 18 }}>
            <View style={{ gap: 6 }}>
              <Text style={{ color: C.ink, fontFamily: SERIF, fontSize: 38, lineHeight: 46 }}>
                {signup ? t('signupTitle') : t('loginTitle')}
              </Text>
              <Text style={{ color: C.sub, fontSize: 15 }}>{signup ? t('signupSub') : t('loginSub')}</Text>
            </View>

            <Field
              label={t('email')} icon={<MailIcon />} placeholder={t('emailPh')}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress"
              value={email} onChangeText={setEmail}
            />
            <Field
              label={t('password')} icon={<LockIcon />} secureTextEntry={!show}
              placeholder={signup ? t('passwordNewPh') : t('passwordPh')} autoCapitalize="none"
              textContentType={signup ? 'newPassword' : 'password'}
              value={password} onChangeText={setPassword} onSubmitEditing={submit}
              right={<Pressable onPress={() => setShow(!show)} hitSlop={10}><EyeIcon off={show} /></Pressable>}
            />

            {!signup ? (
              <Pressable onPress={reset} style={{ alignSelf: 'flex-end' }} hitSlop={8}>
                <Text style={{ color: C.link, fontWeight: '700', fontSize: 14 }}>{t('forgot')}</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={submit} disabled={!ready}
              style={({ pressed }) => ({
                height: 56, borderRadius: 18, backgroundColor: C.navy, flexDirection: 'row', alignItems: 'center',
                justifyContent: 'center', gap: 10, opacity: ready ? (pressed ? 0.85 : 1) : 0.45, marginTop: 4,
              })}
            >
              <Text style={{ color: C.white, fontSize: 16, fontWeight: '700' }}>{signup ? t('signUp') : t('signIn')}</Text>
              <ArrowIcon />
            </Pressable>

            <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              <Text style={{ color: C.sub, fontSize: 14 }}>{signup ? t('haveLead') : t('newTo')}</Text>
              <Pressable onPress={() => setSignup(!signup)} hitSlop={8}>
                <Text style={{ color: C.link, fontWeight: '700', fontSize: 14 }}>{signup ? t('loginLink') : t('createLink')}</Text>
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 4 }}>
              {(['en', 'th'] as const).map((l) => (
                <Pressable key={l} onPress={() => setLang(l)} hitSlop={8}>
                  <Text style={{ color: lang === l ? C.link : C.sub, fontWeight: lang === l ? '700' : '500', fontSize: 13 }}>
                    {l === 'en' ? 'English' : 'ไทย'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
