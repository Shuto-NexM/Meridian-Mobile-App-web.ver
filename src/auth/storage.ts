// ─── MERIDIAN Mobile Auth Storage ─────────────────────────────────────────────
//
// Uses expo-secure-store on iOS (Keychain) and Android (EncryptedSharedPreferences).
// expo-secure-store is not available on web — sessions are not persisted on web.
// ─────────────────────────────────────────────────────────────────────────────

import { Platform } from 'react-native';
import { AuthSession } from './types';

const SESSION_KEY = 'meridian_auth_session_v1';

let SecureStore: typeof import('expo-secure-store') | null = null;
if (Platform.OS !== 'web') {
  // Dynamic require so the web bundle doesn't fail if the native module is absent.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SecureStore = require('expo-secure-store');
  } catch {
    // Secure storage unavailable; sessions will not persist.
  }
}

export async function saveSession(session: AuthSession): Promise<void> {
  if (!SecureStore) return;
  try {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Silently swallow storage errors — the session lives in memory regardless.
  }
}

export async function loadSession(): Promise<AuthSession | null> {
  if (!SecureStore) return null;
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  if (!SecureStore) return;
  try {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  } catch {
    // Nothing to clear or storage unavailable.
  }
}
