import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Share } from 'react-native';

import { documentsModule } from '@/src/app.module';

type Params = { resourceId?: string; title?: string; url?: string };

function alertError(title: string, error: unknown, fallback: string) {
  Alert.alert(title, error instanceof Error ? error.message : fallback);
}

/**
 * Fiche d'un document : son lien (donné par l'écran précédent ou retrouvé dans la
 * médiathèque), ouverture, partage, question au chat.
 */
export function useDocumentViewerViewModel() {
  const router = useRouter();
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
      Alert.alert('Document indisponible', error ?? 'Le lien du document est absent.');
      return;
    }
    await Linking.openURL(documentUrl).catch((cause: unknown) =>
      alertError('Ouverture impossible', cause, 'Le lien du document n’a pas pu être ouvert.'),
    );
  }, [documentUrl, error]);

  const download = useCallback(() => {
    Alert.alert('Téléchargement indisponible', 'Le téléchargement des documents hors ligne n’est pas encore pris en charge.');
  }, []);

  const showActions = useCallback(() => setActionsVisible(true), []);
  const hideActions = useCallback(() => setActionsVisible(false), []);

  const share = useCallback(async () => {
    setActionsVisible(false);
    if (!resourceId || !documentUrl) {
      Alert.alert('Partager', 'Aucun lien de document disponible.');
      return;
    }
    await Share.share({ message: documentUrl }).catch((cause: unknown) =>
      alertError('Partage impossible', cause, 'Le lien n’a pas pu être partagé.'),
    );
  }, [documentUrl, resourceId]);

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
