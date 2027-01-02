import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { Document } from '@/src/features/documents/domain/models/document';

/** Ouvre la fiche d'un document. */
export function useOpenDocument() {
  const router = useRouter();
  return useCallback(
    (document: Document) =>
      router.push({ pathname: '/document', params: { resourceId: document.id, title: document.name, url: document.url } }),
    [router],
  );
}
