import { setLegacyColors } from '@/src/core/theme/colors';
import type { ThemeColors, ThemeMode } from '@/src/core/theme/theme-colors';
import { THEME_COLORS } from '@/src/core/theme/theme-colors';
import Storage from 'expo-sqlite/kv-store';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

export type ThemePreference = 'system' | 'light' | 'dark';
export type { ThemeColors, ThemeMode } from '@/src/core/theme/theme-colors';

type ThemeContextValue = {
  preference: ThemePreference;
  mode: ThemeMode;
  colors: ThemeColors;
  setTheme: (preference: ThemePreference) => Promise<void>;
};

const THEME_STORAGE_KEY = 'about-us.theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

const LEGACY_COLOR_MAP: Record<string, keyof ThemeColors> = {
  '#FFFFFF': 'background',
  '#1B2133': 'text',
  '#5B6478': 'textMuted',
  '#0050E6': 'primary',
  '#E2E6F0': 'border',
  '#E5E8F0': 'border',
  '#F7F7F7': 'surface',
  '#F3F6FD': 'surface',
  '#E6EEFE': 'primary',
  '#8D9099': 'textMuted',
  '#D5E0F6': 'border',
  '#F7F8FA': 'background',
  '#FEF0B9': 'surface',
  '#FFF1EA': 'surface',
  '#9A3B12': 'danger',
  '#DC2626': 'danger',
};

function transformStyle(
  style: Record<string, unknown>,
  colors: ThemeColors,
): Record<string, unknown> {
  const result = { ...style };

  for (const [property, value] of Object.entries(result)) {
    if (typeof value !== 'string') {
      continue;
    }

    if (property === 'color' && value === '#FFFFFF') {
      continue;
    }

    const semantic = LEGACY_COLOR_MAP[value];
    if (semantic) {
      result[property] = colors[semantic];
    }
  }

  return result;
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemMode = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>('system');
  const hasUserChanged = useRef(false);

  useEffect(() => {
    let active = true;

    void (async () => {
      let next: ThemePreference = 'system';

      try {
        const stored = await Storage.getItem(THEME_STORAGE_KEY);
        next = isThemePreference(stored) ? stored : 'system';
      } catch (error) {
        console.error('[ThemeService] Unable to read theme preference.', error);
      }

      if (active && !hasUserChanged.current) {
        setPreference(next);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback(async (value: ThemePreference) => {
    const next = isThemePreference(value) ? value : 'system';
    hasUserChanged.current = true;
    setPreference(next);

    try {
      await Storage.setItem(THEME_STORAGE_KEY, next);
    } catch (error) {
      console.error('[ThemeService] Unable to save theme preference.', error);
    }
  }, []);

  const mode: ThemeMode =
    preference === 'system'
      ? systemMode === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  useEffect(() => {
    setLegacyColors(THEME_COLORS[mode]);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      mode,
      colors: THEME_COLORS[mode],
      setTheme,
    }),
    [mode, preference, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }
  return context;
}

export function useThemedStyles<T extends Record<string, unknown>>(styles: T): T {
  const { colors } = useTheme();
  
  return useMemo(() => {
    const mutableStyles = { ...styles } as Record<string, unknown>;

    for (const key of Object.keys(mutableStyles)) {
      const style = StyleSheet.flatten(mutableStyles[key] as never);
      if (style && typeof style === 'object') {
        mutableStyles[key] = transformStyle(style, colors);
      }
    }

    return mutableStyles as T;
  }, [colors, styles]);
}
