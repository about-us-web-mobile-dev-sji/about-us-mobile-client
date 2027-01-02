import type { Preferences } from '@/src/features/settings/domain/models/preferences';
import type { PreferencesStore } from '@/src/features/settings/domain/ports/preferences.store';

/** Applique une modification et enregistre le résultat, qui est renvoyé. */
export class UpdatePreferences {
  constructor(private readonly store: PreferencesStore) {}

  async execute(current: Preferences, change: Partial<Preferences>): Promise<Preferences> {
    const next = { ...current, ...change };
    await this.store.save(next);
    return next;
  }
}
