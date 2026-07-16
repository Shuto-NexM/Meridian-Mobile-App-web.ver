import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistedState, STORAGE_SCHEMA_VERSION } from './types';
import { DEFAULT_PERSISTED_STATE } from './defaults';

const STORAGE_KEY = 'meridian_app_state_v1';

export async function loadPersistedState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED_STATE };

    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    // Version mismatch — schema changed; reset to defaults rather than corrupt state
    if (parsed.storageVersion !== STORAGE_SCHEMA_VERSION) {
      if (__DEV__) console.warn('[MERIDIAN] Storage version mismatch — resetting to defaults');
      return { ...DEFAULT_PERSISTED_STATE };
    }

    // Spread defaults first so any new fields added in future versions have values
    return { ...DEFAULT_PERSISTED_STATE, ...parsed };
  } catch {
    if (__DEV__) console.warn('[MERIDIAN] Failed to load persisted state — using defaults');
    return { ...DEFAULT_PERSISTED_STATE };
  }
}

export async function savePersistedState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Non-fatal — app continues with in-memory state; next save may succeed
    if (__DEV__) console.warn('[MERIDIAN] Failed to save state');
  }
}

export async function clearPersistedState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    if (__DEV__) console.warn('[MERIDIAN] Failed to clear state');
  }
}
