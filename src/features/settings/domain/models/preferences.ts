export const ANSWER_STYLES = ['Concis', 'Équilibré', 'Détaillé'] as const;
export type AnswerStyle = (typeof ANSWER_STYLES)[number];

/**
 * Préférences gardées sur l'appareil. Seul le style de réponse est réglé depuis
 * l'application ; thème et langue ont leur propre stockage (core/theme, core/i18n).
 */
export type Preferences = {
  appearance: 'Clair' | 'Sombre' | 'Système';
  language: 'Français' | 'English';
  answerStyle: AnswerStyle;
  notificationsEnabled: boolean;
  wifiOnly: boolean;
  keepHistory: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
  appearance: 'Système',
  language: 'Français',
  answerStyle: 'Équilibré',
  notificationsEnabled: false,
  wifiOnly: true,
  keepHistory: true,
};
