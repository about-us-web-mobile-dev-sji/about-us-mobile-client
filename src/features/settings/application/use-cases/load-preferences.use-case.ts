import type { Preferences } from '@/src/features/settings/domain/models/preferences';
import type { PreferencesStore } from '@/src/features/settings/domain/ports/preferences.store';

export class LoadPreferences {
  constructor(private readonly store: PreferencesStore) {}

  execute(): Promise<Preferences> {
    return this.store.load();
  }
}
