import { vars } from 'nativewind';

import { THEME_COLORS, type ThemeColors } from '@/src/core/theme/theme-colors';

/** « #145EA8 » → « 20 94 168 », le format des variables CSS de gluestack. */
function rgb(hex: string): string {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16)).join(' ');
}

/**
 * Variables de gluestack tirées de la palette de l'application (core/theme) :
 * les composants gluestack gardent l'apparence actuelle, en clair comme en sombre.
 */
function gluestackVariables(palette: ThemeColors) {
  return {
    '--primary': rgb(palette.primary),
    '--primary-foreground': rgb(palette.onPrimary),
    '--card': rgb(palette.surface),
    '--secondary': rgb(palette.surface),
    '--secondary-foreground': rgb(palette.text),
    '--background': rgb(palette.background),
    '--popover': rgb(palette.background),
    '--popover-foreground': rgb(palette.text),
    '--muted': rgb(palette.surface),
    '--muted-foreground': rgb(palette.textMuted),
    '--destructive': rgb(palette.danger),
    '--foreground': rgb(palette.text),
    '--border': rgb(palette.border),
    '--input': rgb(palette.input),
    '--ring': rgb(palette.primary),
    '--accent': rgb(palette.surface),
    '--accent-foreground': rgb(palette.text),
    // Jetons propres à l'application (voir tailwind.config.js).
    '--field': rgb(palette.input),
    '--tint': rgb(palette.tint),
    '--subtle': rgb(palette.textSubtle),
    '--success': rgb(palette.success),
    '--highlight': rgb(palette.highlight),
    '--offline': rgb(palette.offlineBackground),
    '--offline-foreground': rgb(palette.offlineText),
  };
}

// Raw color values, derived from THEME_COLORS: change the palette there.
export const colors = {
  light: gluestackVariables(THEME_COLORS.light),
  dark: gluestackVariables(THEME_COLORS.dark),
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
