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
import { useColorScheme } from 'react-native';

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
