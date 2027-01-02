export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  border: string;
  danger: string;
};

export const THEME_COLORS: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#F7F8FA',
    surface: '#FFFFFF',
    text: '#111827',
    textMuted: '#596273',
    primary: '#145EA8',
    border: '#CBD5E1',
    danger: '#B42318',
  },
  dark: {
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    textMuted: '#CBD5E1',
    primary: '#60A5FA',
    border: '#475569',
    danger: '#FCA5A5',
  },
};
