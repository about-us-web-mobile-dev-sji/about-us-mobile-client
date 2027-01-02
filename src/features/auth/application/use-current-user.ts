import { useEffect, useState } from 'react';

import type { CurrentUser } from '@/src/features/auth/domain/auth.models';
import { authRepository } from '@/src/features/auth/application/auth-repository';

/** Compte connecté, chargé une fois à l'affichage. */
export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authRepository
      .getCurrentUser()
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Impossible de charger le compte.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { user, loading, error };
}
