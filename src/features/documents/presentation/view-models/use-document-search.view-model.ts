import { useCallback, useEffect, useState } from 'react';

import { documentsModule } from '@/src/app.module';
import type { Document } from '@/src/features/documents/domain/models/document';
import { useOpenDocument } from '@/src/features/documents/presentation/hooks/use-open-document';

const DEBOUNCE_MS = 250;

/** Écran Recherche : la médiathèque filtrée 250 ms après la dernière frappe. */
export function useDocumentSearchViewModel() {
  const openDocument = useOpenDocument();
  const [query, setQueryValue] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      documentsModule.searchDocuments
        .execute(query)
        .then((items) => {
          if (active) setDocuments(items);
        })
        .catch((cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : 'Impossible de rechercher dans la médiathèque.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [attempt, query]);

  const setQuery = useCallback((value: string) => {
    setLoading(true);
    setError(null);
    setQueryValue(value);
  }, []);

  const clear = useCallback(() => setQuery(''), [setQuery]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((count) => count + 1);
  }, []);

  const trimmed = query.trim();
  return {
    query,
    setQuery,
    clear,
    documents,
    loading,
    error,
    retry,
    openDocument,
    title: trimmed ? 'Résultats dans la médiathèque' : 'Documents de votre école',
    emptyMessage: trimmed
      ? `Aucun document ne correspond à « ${trimmed} ».`
      : 'Aucun document n’est disponible dans cette médiathèque.',
  };
}
