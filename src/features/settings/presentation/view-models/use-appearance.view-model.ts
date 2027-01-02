import { LANGUAGES, useLanguage } from '@/src/core/i18n/language';
import { useTheme, type ThemePreference } from '@/src/core/theme/theme';

const THEME_OPTIONS = [
  { value: 'system', labelKey: 'appearance.theme.system' },
  { value: 'light', labelKey: 'appearance.theme.light' },
  { value: 'dark', labelKey: 'appearance.theme.dark' },
] as const satisfies readonly { value: ThemePreference; labelKey: string }[];

/** Écran Apparence : thème et langue, gardés par core/theme et core/i18n. */
export function useAppearanceViewModel() {
  const { preference, mode, colors, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return {
    t,
    colors,
    mode,
    theme: preference,
    setTheme,
    themeOptions: THEME_OPTIONS.map((option) => ({ ...option, label: t(option.labelKey) })),
    language,
    setLanguage,
    languageOptions: LANGUAGES.map((option) => ({ ...option, label: t(option.labelKey) })),
  };
}
