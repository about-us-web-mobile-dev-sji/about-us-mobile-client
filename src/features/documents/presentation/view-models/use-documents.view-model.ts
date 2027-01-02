import { useCallback, useEffect, useState } from 'react';

import { documentsModule } from '@/src/app.module';
import type { Document } from '@/src/features/documents/domain/models/document';
import { useOpenDocument } from '@/src/features/documents/presentation/hooks/use-open-document';

const LOAD_ERROR = 'Impossible de charger les documents.';

/** Écran Documents : la médiathèque de l'espace. */
export function useDocumentsViewModel() {
  const openDocument = useOpenDocument();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    documentsModule.listDocuments
      .execute()
      .then((items) => {
        if (active) setDocuments(items);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((count) => count + 1);
  }, []);

  return { documents, loading, error, reload, openDocument };
}
