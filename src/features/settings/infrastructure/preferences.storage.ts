import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import {
  DEFAULT_PREFERENCES,
  type AppPreferences,
  type PreferencesRepository,
} from '@/src/features/settings/domain/preferences';

const PREFERENCES_KEY = 'about-us.preferences';

let webPreferences: AppPreferences = DEFAULT_PREFERENCES;

export async function getPreferences(): Promise<AppPreferences> {
  if (Platform.OS === 'web') return webPreferences;

  const rawPreferences = await SecureStore.getItemAsync(PREFERENCES_KEY);
  if (!rawPreferences) return DEFAULT_PREFERENCES;

  const stored: unknown = JSON.parse(rawPreferences);
  if (!stored || typeof stored !== 'object') return DEFAULT_PREFERENCES;

  const value = stored as Partial<AppPreferences>;
  return {
    appearance:
      value.appearance === 'Clair' ||
      value.appearance === 'Sombre' ||
      value.appearance === 'Système'
        ? value.appearance
        : DEFAULT_PREFERENCES.appearance,
    language:
      value.language === 'Français' || value.language === 'English'
        ? value.language
        : DEFAULT_PREFERENCES.language,
    answerStyle:
      value.answerStyle === 'Concis' ||
      value.answerStyle === 'Équilibré' ||
      value.answerStyle === 'Détaillé'
        ? value.answerStyle
        : DEFAULT_PREFERENCES.answerStyle,
    notificationsEnabled:
      typeof value.notificationsEnabled === 'boolean'
        ? value.notificationsEnabled
        : DEFAULT_PREFERENCES.notificationsEnabled,
    wifiOnly:
      typeof value.wifiOnly === 'boolean'
        ? value.wifiOnly
        : DEFAULT_PREFERENCES.wifiOnly,
    keepHistory:
      typeof value.keepHistory === 'boolean'
        ? value.keepHistory
        : DEFAULT_PREFERENCES.keepHistory,
  };
}

export async function savePreferences(preferences: AppPreferences) {
  if (Platform.OS === 'web') {
    webPreferences = preferences;
    return;
  }
  await SecureStore.setItemAsync(PREFERENCES_KEY, JSON.stringify(preferences));
}

/** Implémentation du port PreferencesRepository (SecureStore, mémoire sur le web). */
export const secureStorePreferencesRepository: PreferencesRepository = {
  getPreferences,
  savePreferences,
};
