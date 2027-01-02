import { THEME_COLORS } from '@/src/core/theme/theme-colors';
import type { ThemeColors } from '@/src/core/theme/theme-colors';

type LegacyColorKey =
  | 'background'
  | 'textPrimary'
  | 'textSecondary'
  | 'primary'
  | 'dotInactive'
  | 'border'
  | 'surface'
  | 'inputBackground'
  | 'tint'
  | 'muted'
  | 'sourceBorder'
  | 'pageBackground'
  | 'highlight'
  | 'offlineBackground'
  | 'offlineText'
  | 'danger';

let currentColors: ThemeColors = THEME_COLORS.light;

export function setLegacyColors(colors: ThemeColors): void {
  currentColors = colors;
}

const legacyMap: Record<LegacyColorKey, keyof ThemeColors> = {
  background: 'background',
  textPrimary: 'text',
  textSecondary: 'textMuted',
  primary: 'primary',
  dotInactive: 'border',
  border: 'border',
  surface: 'surface',
  inputBackground: 'surface',
  tint: 'primary',
  muted: 'textMuted',
  sourceBorder: 'border',
  pageBackground: 'background',
  highlight: 'surface',
  offlineBackground: 'surface',
  offlineText: 'danger',
  danger: 'danger',
};

export const Colors = new Proxy({} as Record<LegacyColorKey, string>, {
  get(_target, property: string | symbol) {
    if (typeof property !== 'string' || !(property in legacyMap)) {
      return undefined;
    }
    return currentColors[legacyMap[property as LegacyColorKey]];
  },
});

/*
 * Kept for compatibility with existing imports. Runtime values are provided by
 * the proxy above and follow ThemeProvider.
 */
export const LEGACY_COLORS = {
  background: '#FFFFFF',
  textPrimary: '#1B2133',
  textSecondary: '#5B6478',
  primary: '#0050E6',
  dotInactive: '#E2E6F0',
  border: '#E5E8F0',
  surface: '#F7F7F7',
  inputBackground: '#F3F6FD',
  tint: '#E6EEFE',
  muted: '#8D9099',
  sourceBorder: '#D5E0F6',
  pageBackground: '#F7F8FA',
  highlight: '#FEF0B9',
  offlineBackground: '#FFF1EA',
  offlineText: '#9A3B12',
  danger: '#DC2626',
} as const;