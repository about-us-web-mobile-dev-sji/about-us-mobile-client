import { LoadPreferences } from '@/src/features/settings/application/use-cases/load-preferences.use-case';
import { UpdatePreferences } from '@/src/features/settings/application/use-cases/update-preferences.use-case';
import { SecureStorePreferencesStore } from '@/src/features/settings/infrastructure/storage/secure-store-preferences.store';

/** Composition de la feature settings. */
export function createSettingsModule() {
  const store = new SecureStorePreferencesStore();
  return {
    loadPreferences: new LoadPreferences(store),
    updatePreferences: new UpdatePreferences(store),
  };
}

export type SettingsModule = ReturnType<typeof createSettingsModule>;
