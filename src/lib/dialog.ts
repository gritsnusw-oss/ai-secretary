import { Alert, Platform } from 'react-native';

/** Alert.alert does nothing on web, so use the browser's own dialogs there. */
export function notify(title: string, message?: string): void {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n${message}` : title);
  else Alert.alert(title, message);
}

/** Ask before a destructive action. */
export function confirmAction(
  title: string, onConfirm: () => void, labels: { ok: string; cancel: string },
): void {
  if (Platform.OS === 'web') {
    if (window.confirm(title)) onConfirm();
    return;
  }
  Alert.alert(title, undefined, [
    { text: labels.cancel, style: 'cancel' },
    { text: labels.ok, style: 'destructive', onPress: onConfirm },
  ]);
}
