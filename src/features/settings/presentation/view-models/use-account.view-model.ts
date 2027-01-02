import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { authModule } from '@/src/app.module';
import type { CurrentUser } from '@/src/features/auth';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

/** « SUPER_ADMIN » → « super admin » ; sans rôle, un libellé neutre. */
function roleLabel(user: CurrentUser | null) {
  return user?.role ? user.role.toLowerCase().replace(/_/g, ' ') : 'Compte connecté';
}

/** Compte affiché dans les paramètres, et déconnexion. */
export function useAccountViewModel() {
  const dialog = useDialog();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authModule.getCurrentUser
      .execute()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Impossible de charger le compte.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authModule.signOut.execute();
    } catch (cause) {
      dialog.alert(
        'Déconnexion du serveur impossible',
        cause instanceof Error ? cause.message : 'La session locale a été supprimée.',
      );
    }
    router.replace('/login');
  }, [dialog, router]);

  return { user, loading, error, role: roleLabel(user), signOut };
}
