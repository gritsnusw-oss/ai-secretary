import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { addFile, addNote } from '../../lib/data';
import { notify } from '../../lib/dialog';
import { AI_ENABLED } from '../../lib/config';
import { useI18n } from '../../lib/i18n';
import { Button, ScreenHeader, TAB_BAR_SPACE, s, useTheme } from '../../lib/ui';

export default function Add() {
  const th = useTheme();
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
      notify(t(AI_ENABLED ? 'saved' : 'savedLocal'));
      setTitle(''); setText('');
      router.navigate('/');
    } catch (e: any) {
      notify(t('error'), e?.message ?? '');
    } finally {
      setBusy(false);
    }
  }

  const pickPdf = () => run(async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
    if (r.canceled) return;
    const f = r.assets[0];
    await addFile('pdf', f.uri, f.name, 'application/pdf');
  });

  const fromImage = (camera: boolean) => run(async () => {
    const perm = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled) return;
    const a = r.assets[0];
    await addFile('image', a.uri, a.fileName ?? `photo-${Date.now()}.jpg`, a.mimeType ?? 'image/jpeg');
  });

  const input = [s.input, { color: th.text, backgroundColor: th.card }, th.shadow];
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: th.bg }}>
      <ScreenHeader title={t('add')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_SPACE, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: th.sub, fontWeight: '600' }}>{t('writeNote')}</Text>
        <TextInput style={input} placeholder={t('titleOptional')} placeholderTextColor={th.sub} value={title} onChangeText={setTitle} />
        <TextInput style={[...input, { minHeight: 160, textAlignVertical: 'top' }]} multiline
          placeholder={t('notePlaceholder')} placeholderTextColor={th.sub} value={text} onChangeText={setText} />
        <Button label={busy ? t('saving') : t('save')} disabled={busy || !text.trim()} onPress={() => run(() => addNote(text, title))} />
        <View style={{ height: 1, backgroundColor: th.border, marginVertical: 6 }} />
        <Button secondary label={`📕 ${t('pickPdf')}`} onPress={pickPdf} disabled={busy} />
        <Button secondary label={`🖼️ ${t('pickImage')}`} onPress={() => fromImage(false)} disabled={busy} />
        <Button secondary label={`📷 ${t('takePhoto')}`} onPress={() => fromImage(true)} disabled={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
