import { getApp, getApps, initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';

// Web build: the browser keeps the sign-in by itself, so no React Native persistence is needed.
const config = {
  // A placeholder keeps start-up from throwing when the setup is missing; the app then shows a message.
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'missing-api-key',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(config);

// Stay signed in on this browser until the user taps Sign out (survives closing the tab and the browser).
function makeAuth() {
  try {
    return initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  } catch {
    return getAuth(app); // already initialised (fast refresh)
  }
}
export const auth = makeAuth();
// Ask the browser not to evict the stored sign-in when disk space is low.
if (typeof navigator !== 'undefined') navigator.storage?.persist?.().catch(() => {});
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app, process.env.EXPO_PUBLIC_FUNCTIONS_REGION ?? 'asia-southeast1');

/** True when the EXPO_PUBLIC_FIREBASE_* variables were not set when the app was built. */
export const configMissing = !process.env.EXPO_PUBLIC_FIREBASE_API_KEY || !process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
