import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ArchiveProvider, AuthProvider, useAuth } from '../lib/data';
import { I18nProvider } from '../lib/i18n';
import { useTheme } from '../lib/ui';

function Gate() {
  const { user, ready } = useAuth();
  const segments = useSegments();
  const th = useTheme();

  useEffect(() => {
    if (!ready) return;
    const onLogin = segments[0] === 'login';
    if (!user && !onLogin) router.replace('/login');
    else if (user && onLogin) router.replace('/');
  }, [user, ready, segments]);

  if (!ready) {
    return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: th.bg }}><ActivityIndicator /></View>;
  }
  const stack = (
    <Stack screenOptions={{ headerStyle: { backgroundColor: th.bg }, headerTintColor: th.text, headerShadowVisible: false, contentStyle: { backgroundColor: th.bg } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="category/[id]" options={{ title: '' }} />
      <Stack.Screen name="item/[id]" options={{ title: '' }} />
    </Stack>
  );
  // Key by uid so a different account never sees the previous account's listeners.
  return user ? <ArchiveProvider key={user.uid} uid={user.uid}>{stack}</ArchiveProvider> : stack;
}

export default function Root() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <AuthProvider>
          <StatusBar style="auto" />
          <Gate />
        </AuthProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
