import type { Preferences } from '@/src/features/settings/domain/models/preferences';

/** Port de stockage des préférences. */
export interface PreferencesStore {
  load(): Promise<Preferences>;
  save(preferences: Preferences): Promise<void>;
}
