import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Share } from 'react-native';

import { documentsModule } from '@/src/app.module';
import { errorMessage } from '@/src/core/errors/error-message';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

type Params = { resourceId?: string; title?: string; url?: string };

/**
 * Fiche d'un document : son lien (donné par l'écran précédent ou retrouvé dans la
 * médiathèque), ouverture, partage, question au chat.
 */
export function useDocumentViewerViewModel() {
  const router = useRouter();
  const dialog = useDialog();
  const { resourceId, title, url } = useLocalSearchParams<Params>();
  const [documentUrl, setDocumentUrl] = useState(url || '');
  const [error, setError] = useState<string | null>(null);
  const [actionsVisible, setActionsVisible] = useState(false);
  const documentTitle = title || 'Document';

  useEffect(() => {
    if (!resourceId || documentUrl) return;
    let active = true;
    documentsModule.findDocument
      .execute(resourceId)
      .then((document) => {
        if (active) setDocumentUrl(document.url);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Impossible de charger ce document.');
      });
    return () => {
      active = false;
    };
  }, [documentUrl, resourceId]);

  const open = useCallback(async () => {
    if (!documentUrl) {
      dialog.alert('Document indisponible', error ?? 'Le lien du document est absent.');
      return;
    }
    await Linking.openURL(documentUrl).catch((cause: unknown) =>
      dialog.alert('Ouverture impossible', errorMessage(cause, 'Le lien du document n’a pas pu être ouvert.')),
    );
  }, [dialog, documentUrl, error]);

  const download = useCallback(() => {
    dialog.alert('Téléchargement indisponible', 'Le téléchargement des documents hors ligne n’est pas encore pris en charge.');
  }, [dialog]);

  const showActions = useCallback(() => setActionsVisible(true), []);
  const hideActions = useCallback(() => setActionsVisible(false), []);

  const share = useCallback(async () => {
    setActionsVisible(false);
    if (!resourceId || !documentUrl) {
      dialog.alert('Partager', 'Aucun lien de document disponible.');
      return;
    }
    await Share.share({ message: documentUrl }).catch((cause: unknown) =>
      dialog.alert('Partage impossible', errorMessage(cause, 'Le lien n’a pas pu être partagé.')),
    );
  }, [dialog, documentUrl, resourceId]);

  const askAbout = useCallback(() => {
    setActionsVisible(false);
    router.push({
      pathname: '/chat',
      params: { question: 'Résume ce document', document: resourceId ?? '', documentName: documentTitle },
    });
  }, [documentTitle, resourceId, router]);

  return {
    title: documentTitle,
    fromLibrary: Boolean(resourceId),
    documentUrl,
    error,
    open,
    download,
    actionsVisible,
    showActions,
    hideActions,
    share,
    askAbout,
    back: () => router.back(),
    search: () => router.push('/search'),
    browse: () => router.replace('/documents'),
  };
}
