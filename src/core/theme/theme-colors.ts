export type ThemeMode = 'light' | 'dark';

/** Palette de l'application. Le clair reprend les maquettes ; le sombre est neutre (gris sans teinte bleue). */
export type ThemeColors = {
  /** Fond des écrans. */
  background: string;
  /** Pastilles, boutons secondaires, survol. */
  surface: string;
  /** Champs de saisie et de recherche. */
  input: string;
  /** Bulle de question, citations, élément actif. */
  tint: string;
  text: string;
  /** Texte secondaire (métadonnées, sous-titres). */
  textMuted: string;
  /** Texte discret (placeholders, sections). */
  textSubtle: string;
  primary: string;
  /** Texte sur fond `primary`. */
  onPrimary: string;
  border: string;
  danger: string;
  success: string;
  /** Surlignage d'un extrait cité. */
  highlight: string;
  offlineBackground: string;
  offlineText: string;
};

export const THEME_COLORS: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#FFFFFF',
    surface: '#F7F7F7',
    input: '#F3F6FD',
    tint: '#E6EEFE',
    text: '#1B2133',
    textMuted: '#5B6478',
    textSubtle: '#8D9099',
    primary: '#0050E6',
    onPrimary: '#FFFFFF',
    border: '#E2E6F0',
    danger: '#E5252A',
    success: '#16A34A',
    highlight: '#FEF0B9',
    offlineBackground: '#FFF1EA',
    offlineText: '#9A3B12',
  },
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    input: '#1E1E1E',
    tint: '#2A2A2A',
    text: '#EDEDED',
    textMuted: '#A3A3A3',
    textSubtle: '#737373',
    primary: '#5C8DFF',
    onPrimary: '#121212',
    border: '#2E2E2E',
    danger: '#F87171',
    success: '#4ADE80',
    highlight: '#4A3F16',
    offlineBackground: '#3A2416',
    offlineText: '#F5B38A',
  },
};
