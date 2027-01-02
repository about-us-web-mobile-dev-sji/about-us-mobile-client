import type { PreferencesRepository } from '@/src/features/settings/domain/preferences';
import { secureStorePreferencesRepository } from '@/src/features/settings/infrastructure/preferences.storage';

// Seul endroit qui choisit l'implémentation du port.
export const preferencesRepository: PreferencesRepository = secureStorePreferencesRepository;
