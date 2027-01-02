import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import {
  ANSWER_STYLES,
  DEFAULT_PREFERENCES,
  type Preferences,
} from '@/src/features/settings/domain/models/preferences';
import type { PreferencesStore } from '@/src/features/settings/domain/ports/preferences.store';

const PREFERENCES_KEY = 'about-us.preferences';

function pick<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/** Relit un JSON enregistré : toute valeur absente ou inconnue reprend sa valeur par défaut. */
function toPreferences(stored: unknown): Preferences {
  if (!stored || typeof stored !== 'object') return DEFAULT_PREFERENCES;
  const value = stored as Record<string, unknown>;
  return {
    appearance: pick(value.appearance, ['Clair', 'Sombre', 'Système'] as const, DEFAULT_PREFERENCES.appearance),
    language: pick(value.language, ['Français', 'English'] as const, DEFAULT_PREFERENCES.language),
    answerStyle: pick(value.answerStyle, ANSWER_STYLES, DEFAULT_PREFERENCES.answerStyle),
    notificationsEnabled: bool(value.notificationsEnabled, DEFAULT_PREFERENCES.notificationsEnabled),
    wifiOnly: bool(value.wifiOnly, DEFAULT_PREFERENCES.wifiOnly),
    keepHistory: bool(value.keepHistory, DEFAULT_PREFERENCES.keepHistory),
  };
}

/** Adaptateur SecureStore du port PreferencesStore ; en mémoire sur le web. */
export class SecureStorePreferencesStore implements PreferencesStore {
  private webPreferences: Preferences = DEFAULT_PREFERENCES;

  async load(): Promise<Preferences> {
    if (Platform.OS === 'web') return this.webPreferences;
    const raw = await SecureStore.getItemAsync(PREFERENCES_KEY);
    return raw ? toPreferences(JSON.parse(raw)) : DEFAULT_PREFERENCES;
  }

  async save(preferences: Preferences): Promise<void> {
    if (Platform.OS === 'web') {
      this.webPreferences = preferences;
      return;
    }
    await SecureStore.setItemAsync(PREFERENCES_KEY, JSON.stringify(preferences));
  }
}
