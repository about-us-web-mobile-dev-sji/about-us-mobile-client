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
function gluestackVariables(palette: ThemeColors, onPrimary: string) {
  return {
    '--primary': rgb(palette.primary),
    '--primary-foreground': rgb(onPrimary),
    '--card': rgb(palette.surface),
    '--secondary': rgb(palette.background),
    '--secondary-foreground': rgb(palette.text),
    '--background': rgb(palette.background),
    '--popover': rgb(palette.surface),
    '--popover-foreground': rgb(palette.text),
    '--muted': rgb(palette.background),
    '--muted-foreground': rgb(palette.textMuted),
    '--destructive': rgb(palette.danger),
    '--foreground': rgb(palette.text),
    '--border': rgb(palette.border),
    '--input': rgb(palette.border),
    '--ring': rgb(palette.primary),
    '--accent': rgb(palette.surface),
    '--accent-foreground': rgb(palette.text),
  };
}

// Raw color values, derived from THEME_COLORS: change the palette there.
export const colors = {
  light: gluestackVariables(THEME_COLORS.light, '#FFFFFF'),
  dark: gluestackVariables(THEME_COLORS.dark, THEME_COLORS.dark.background),
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
