import Storage from 'expo-sqlite/kv-store';
import i18next from 'i18next';
import {
  initReactI18next,
  useTranslation,
} from 'react-i18next';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Resource, TFunction } from 'i18next';

import en from '@/src/core/i18n/locales/en.json';
import fr from '@/src/core/i18n/locales/fr.json';

export const LANGUAGES = [
  { code: 'fr', resource: fr, labelKey: 'appearance.language.fr' },
  { code: 'en', resource: en, labelKey: 'appearance.language.en' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: TFunction;
};

const LANGUAGE_STORAGE_KEY = 'about-us.language';

const resources = LANGUAGES.reduce<Resource>((result, entry) => {
  result[entry.code] = { translation: entry.resource };
  return result;
}, {});

// i18next.use est la méthode de l'instance par défaut, pas l'export nommé `use`.
// eslint-disable-next-line import/no-named-as-default-member
void i18next.use(initReactI18next).init({
  resources,
  lng: 'fr',
  fallbackLng: 'fr',
  supportedLngs: LANGUAGES.map((entry) => entry.code),
  interpolation: { escapeValue: false },
  returnNull: false,
});

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLanguage(value: unknown): value is Language {
  return (
    typeof value === 'string' &&
    LANGUAGES.some((entry) => entry.code === value)
  );
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { i18n, t } = useTranslation();
  const [language, setLanguageState] = useState<Language>('fr');
  const hasUserChanged = useRef(false);

  useEffect(() => {
    let active = true;

    void (async () => {
      let next: Language = 'fr';

      try {
        const stored = await Storage.getItem(LANGUAGE_STORAGE_KEY);
        next = isLanguage(stored) ? stored : 'fr';
      } catch (error) {
        console.error('[LanguageService] Unable to read language preference.', error);
      }

      if (active && !hasUserChanged.current) {
        setLanguageState(next);
        try {
          await i18n.changeLanguage(next);
        } catch (error) {
          console.error('[LanguageService] Unable to apply language.', error);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [i18n]);

  const setLanguage = useCallback(
    async (value: Language) => {
      const next = isLanguage(value) ? value : 'fr';
      hasUserChanged.current = true;
      setLanguageState(next);

      try {
        await i18n.changeLanguage(next);
      } catch (error) {
        console.error('[LanguageService] Unable to apply language.', error);
      }

      try {
        await Storage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch (error) {
        console.error('[LanguageService] Unable to save language preference.', error);
      }
    },
    [i18n],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider.');
  }
  return context;
}
