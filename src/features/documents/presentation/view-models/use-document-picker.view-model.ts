import { useCallback, useEffect, useState } from 'react';

import { documentsModule } from '@/src/app.module';
import type { Document } from '@/src/features/documents/domain/models/document';

/** Feuille « joindre un document » : la liste est rechargée à chaque ouverture. */
export function useDocumentPickerViewModel() {
  const [visible, setVisible] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    documentsModule.listDocuments
      .execute()
      .then((items) => {
        if (active) setDocuments(items);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Impossible de charger les documents.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visible]);

  const open = useCallback(() => {
    setLoading(true);
    setError(null);
    setVisible(true);
  }, []);

  const close = useCallback(() => setVisible(false), []);

  return { visible, open, close, documents, loading, error };
}
