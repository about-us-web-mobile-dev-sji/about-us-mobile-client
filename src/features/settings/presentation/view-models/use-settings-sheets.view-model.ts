import { useCallback, useState } from 'react';

import type { CurrentUser } from '@/src/features/auth';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

export type InfoTopic = 'account' | 'session' | 'notifications' | 'offline' | 'history';

type Info = { title: string; message: string };

function infoFor(topic: InfoTopic, user: CurrentUser | null, role: string, accountError: string | null): Info {
  switch (topic) {
    case 'account':
      return {
        title: 'Compte Google',
        message: user ? `${user.email}\nRôle : ${role}` : accountError ?? 'Aucune session active.',
      };
    case 'session':
      return {
        title: 'Session',
        message: user
          ? 'Cet appareil est connecté au compte affiché ci-dessus.'
          : 'Reconnectez-vous pour rétablir votre session.',
      };
    case 'notifications':
      return {
        title: 'Notifications push',
        message: 'Les notifications push ne sont pas encore connectées à cette application.',
      };
    case 'offline':
      return {
        title: 'Téléchargements hors ligne',
        message: 'Le téléchargement local des documents n’est pas encore implémenté.',
      };
    case 'history':
      return {
        title: 'Historique',
        message: 'Le backend ne propose pas encore d’API pour enregistrer ou récupérer l’historique des conversations.',
      };
  }
}

type Account = {
  user: CurrentUser | null;
  role: string;
  error: string | null;
  signOut: () => Promise<void>;
};

/** Panneaux d'information des paramètres et confirmation de déconnexion. */
export function useSettingsSheetsViewModel(account: Account) {
  const { user, role, error, signOut } = account;
  const dialog = useDialog();
  const [info, setInfo] = useState<Info | null>(null);

  const showInfo = useCallback(
    (topic: InfoTopic) => setInfo(infoFor(topic, user, role, error)),
    [error, role, user],
  );
  const hideInfo = useCallback(() => setInfo(null), []);

  /** Déconnexion après confirmation. */
  const askLogout = useCallback(async () => {
    const confirmed = await dialog.confirm({
      title: 'Se déconnecter ?',
      message: 'Vous devrez vous reconnecter avec votre compte Google pour accéder à nouveau aux services.',
      confirmLabel: 'Se déconnecter',
      destructive: true,
    });
    if (confirmed) await signOut();
  }, [dialog, signOut]);

  return { info, showInfo, hideInfo, askLogout };
}
