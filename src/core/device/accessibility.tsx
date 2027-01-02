import Storage from 'expo-sqlite/kv-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export type FontScale = 'small' | 'normal' | 'large' | 'xlarge';
export type ContrastMode = 'normal' | 'high';

export type AccessibilitySettings = {
  fontSize: FontScale;
  contrast: ContrastMode;
  reduceMotion: boolean;
  screenReaderEnabled: boolean;
  boldText: boolean;
};

type AccessibilityContextValue = {
  settings: AccessibilitySettings;
  updateSettings: (updates: Partial<AccessibilitySettings>) => Promise<void>;
  getFontSize: (baseSize: number) => number;
  isScreenReaderEnabled: boolean;
};

const ACCESSIBILITY_STORAGE_KEY = 'about-us.accessibility';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 'normal',
  contrast: 'normal',
  reduceMotion: false,
  screenReaderEnabled: false,
  boldText: false,
};

const FONT_SCALE_MAP: Record<FontScale, number> = {
  small: 0.85,
  normal: 1.0,
  large: 1.15,
  xlarge: 1.3,
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const [screenReaderEnabled, setScreenReaderEnabled] = useState(false);

  // Charger les paramètres au démarrage
  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const stored = await Storage.getItem(ACCESSIBILITY_STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored as string) : null;

        // Vérifier l'état du lecteur d'écran
        const isScreenReaderEnabled = await AccessibilityInfo.isScreenReaderEnabled();

        if (active) {
          if (parsed && typeof parsed === 'object') {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...parsed,
              screenReaderEnabled: isScreenReaderEnabled,
            });
          } else {
            setSettings({
              ...DEFAULT_SETTINGS,
              screenReaderEnabled: isScreenReaderEnabled,
            });
          }
          setScreenReaderEnabled(isScreenReaderEnabled);
        }
      } catch (error) {
        console.error('[AccessibilityService] Unable to read settings.', error);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Écouter les changements du lecteur d'écran
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      (isEnabled: boolean) => {
        setScreenReaderEnabled(isEnabled);
        setSettings((prev) => ({ ...prev, screenReaderEnabled: isEnabled }));
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  // Écouter les changements de réduction de mouvement (iOS)
  useEffect(() => {
    if (Platform.OS === 'ios') {
      const subscription = AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        (reduceMotion: boolean) => {
          setSettings((prev) => ({ ...prev, reduceMotion }));
        },
      );

      return () => {
        subscription.remove();
      };
    }
  }, []);

  const updateSettings = useCallback(async (updates: Partial<AccessibilitySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };

      void (async () => {
        try {
          await Storage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(next));
        } catch (error) {
          console.error('[AccessibilityService] Unable to save settings.', error);
        }
      })();

      return next;
    });
  }, []);

  const getFontSize = useCallback(
    (baseSize: number): number => {
      const scale = FONT_SCALE_MAP[settings.fontSize];
      return Math.round(baseSize * scale);
    },
    [settings.fontSize],
  );

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      settings,
      updateSettings,
      getFontSize,
      isScreenReaderEnabled: screenReaderEnabled,
    }),
    [settings, updateSettings, getFontSize, screenReaderEnabled],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider.');
  }
  return context;
}

/**
 * Hook pour annoncer un message au lecteur d'écran
 */
export function useScreenReaderAnnouncement() {
  const { isScreenReaderEnabled } = useAccessibility();

  const announce = useCallback(
    (message: string) => {
      if (isScreenReaderEnabled) {
        AccessibilityInfo.announceForAccessibility(message);
      }
    },
    [isScreenReaderEnabled],
  );

  return { announce, isScreenReaderEnabled };
}

/**
 * Utilitaires pour les labels d'accessibilité
 */
export const AccessibilityUtils = {
  /**
   * Créer un label accessible pour un bouton
   */
  buttonLabel: (action: string, context?: string): string => {
    return context ? `${action}, ${context}` : action;
  },

  /**
   * Créer un hint accessible
   */
  hint: (description: string): string => {
    return description;
  },

  /**
   * Formater un nombre pour l'accessibilité
   */
  formatNumber: (num: number): string => {
    return new Intl.NumberFormat('fr-FR').format(num);
  },

  /**
   * Formater une date pour l'accessibilité
   */
  formatDate: (date: Date): string => {
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(date);
  },

  /**
   * Créer un label pour un état de chargement
   */
  loadingLabel: (context?: string): string => {
    return context ? `Chargement de ${context}` : 'Chargement en cours';
  },

  /**
   * Créer un label pour un état d'erreur
   */
  errorLabel: (error?: string): string => {
    return error ? `Erreur: ${error}` : 'Une erreur est survenue';
  },

  /**
   * Créer un label pour une liste
   */
  listLabel: (itemCount: number, itemType: string): string => {
    return `${itemCount} ${itemType}${itemCount > 1 ? 's' : ''}`;
  },

  /**
   * Créer un label pour une navigation
   */
  navigationLabel: (destination: string, current?: string): string => {
    if (current) {
      return `Aller à ${destination}, actuellement sur ${current}`;
    }
    return `Aller à ${destination}`;
  },
};
