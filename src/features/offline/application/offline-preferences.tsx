import Storage from 'expo-sqlite/kv-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type UserPreferences = {
  offlineDocuments: string[]; // IDs des documents à garder hors ligne
  offlineConversations: string[]; // IDs des conversations à garder hors ligne
  autoDownloadDocuments: boolean;
  maxOfflineStorage: number; // En MB
  notificationsEnabled: boolean;
  hapticFeedback: boolean;
};

type PreferencesContextValue = {
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  addOfflineDocument: (documentId: string) => Promise<void>;
  removeOfflineDocument: (documentId: string) => Promise<void>;
  addOfflineConversation: (conversationId: string) => Promise<void>;
  removeOfflineConversation: (conversationId: string) => Promise<void>;
  isDocumentOffline: (documentId: string) => boolean;
  isConversationOffline: (conversationId: string) => boolean;
};

const PREFERENCES_STORAGE_KEY = 'about-us.preferences';

const DEFAULT_PREFERENCES: UserPreferences = {
  offlineDocuments: [],
  offlineConversations: [],
  autoDownloadDocuments: false,
  maxOfflineStorage: 500, // 500 MB par défaut
  notificationsEnabled: true,
  hapticFeedback: true,
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const stored = await Storage.getItem(PREFERENCES_STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored as string) : null;
        
        if (active && parsed && typeof parsed === 'object') {
          setPreferences({ ...DEFAULT_PREFERENCES, ...parsed });
        }
      } catch (error) {
        console.error('[PreferencesService] Unable to read preferences.', error);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const updatePreferences = useCallback(async (updates: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...updates };
      
      void (async () => {
        try {
          await Storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
        } catch (error) {
          console.error('[PreferencesService] Unable to save preferences.', error);
        }
      })();
      
      return next;
    });
  }, []);

  const addOfflineDocument = useCallback(
    async (documentId: string) => {
      await updatePreferences({
        offlineDocuments: [...preferences.offlineDocuments, documentId],
      });
    },
    [preferences.offlineDocuments, updatePreferences],
  );

  const removeOfflineDocument = useCallback(
    async (documentId: string) => {
      await updatePreferences({
        offlineDocuments: preferences.offlineDocuments.filter((id) => id !== documentId),
      });
    },
    [preferences.offlineDocuments, updatePreferences],
  );

  const addOfflineConversation = useCallback(
    async (conversationId: string) => {
      await updatePreferences({
        offlineConversations: [...preferences.offlineConversations, conversationId],
      });
    },
    [preferences.offlineConversations, updatePreferences],
  );

  const removeOfflineConversation = useCallback(
    async (conversationId: string) => {
      await updatePreferences({
        offlineConversations: preferences.offlineConversations.filter(
          (id) => id !== conversationId,
        ),
      });
    },
    [preferences.offlineConversations, updatePreferences],
  );

  const isDocumentOffline = useCallback(
    (documentId: string) => {
      return preferences.offlineDocuments.includes(documentId);
    },
    [preferences.offlineDocuments],
  );

  const isConversationOffline = useCallback(
    (conversationId: string) => {
      return preferences.offlineConversations.includes(conversationId);
    },
    [preferences.offlineConversations],
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      updatePreferences,
      addOfflineDocument,
      removeOfflineDocument,
      addOfflineConversation,
      removeOfflineConversation,
      isDocumentOffline,
      isConversationOffline,
    }),
    [
      preferences,
      updatePreferences,
      addOfflineDocument,
      removeOfflineDocument,
      addOfflineConversation,
      removeOfflineConversation,
      isDocumentOffline,
      isConversationOffline,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider.');
  }
  return context;
}
