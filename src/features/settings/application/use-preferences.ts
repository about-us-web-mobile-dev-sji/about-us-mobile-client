import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_PREFERENCES, type AppPreferences } from '@/src/features/settings/domain/preferences';
import { preferencesRepository } from '@/src/features/settings/application/preferences-repository';

/** Préférences locales : lues une fois, enregistrées à chaque choix. */
export function usePreferences() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    preferencesRepository
      .getPreferences()
      .then((value) => {
        if (active) setPreferences(value);
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadError(
            cause instanceof Error ? cause.message : 'Impossible de lire les préférences locales.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  /** Enregistre puis applique ; l'erreur remonte à l'écran. */
  const save = useCallback(async (next: AppPreferences) => {
    setSaving(true);
    try {
      await preferencesRepository.savePreferences(next);
      setPreferences(next);
    } finally {
      setSaving(false);
    }
  }, []);

  return { preferences, loading, loadError, saving, save };
}
