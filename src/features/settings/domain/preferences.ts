/** Préférences locales de l'appareil. */
export type AppPreferences = {
  appearance: 'Clair' | 'Sombre' | 'Système';
  language: 'Français' | 'English';
  answerStyle: 'Concis' | 'Équilibré' | 'Détaillé';
  notificationsEnabled: boolean;
  wifiOnly: boolean;
  keepHistory: boolean;
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  appearance: 'Système',
  language: 'Français',
  answerStyle: 'Équilibré',
  notificationsEnabled: false,
  wifiOnly: true,
  keepHistory: true,
};

/** Port des préférences : lecture et écriture, quel que soit le stockage. */
export type PreferencesRepository = {
  getPreferences(): Promise<AppPreferences>;
  savePreferences(preferences: AppPreferences): Promise<void>;
};
