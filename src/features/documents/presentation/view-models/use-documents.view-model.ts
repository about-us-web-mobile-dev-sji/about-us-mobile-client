import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Share } from 'react-native';

import { documentsModule } from '@/src/app.module';
import { documentKind, type Document } from '@/src/features/documents/domain/models/document';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';
import { errorMessage } from '@/src/core/errors/error-message';
import { useOpenDocument } from '@/src/features/documents/presentation/hooks/use-open-document';

const LOAD_ERROR = 'Impossible de charger les documents.';

export type DocumentFilter = 'all' | 'pdf' | 'image';

export const FILTERS: { value: DocumentFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Images' },
];

/** Écran Documents : médiathèque de l'espace, recherche, filtre par type, actions d'un document. */
export function useDocumentsViewModel() {
  const router = useRouter();
  const dialog = useDialog();
  const openDocument = useOpenDocument();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DocumentFilter>('all');
  const [selected, setSelected] = useState<Document | null>(null);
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

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return documents.filter(
      (document) =>
        (filter === 'all' || documentKind(document) === filter) &&
        (!search || document.name.toLowerCase().includes(search)),
    );
  }, [documents, filter, query]);

  const showActions = useCallback((document: Document) => setSelected(document), []);
  const hideActions = useCallback(() => setSelected(null), []);

  const openSelected = useCallback(() => {
    if (selected) openDocument(selected);
    setSelected(null);
  }, [openDocument, selected]);

  const askAboutSelected = useCallback(() => {
    if (selected) {
      router.push({
        pathname: '/chat',
        params: { question: 'Résume ce document', document: selected.id, documentName: selected.name },
      });
    }
    setSelected(null);
  }, [router, selected]);

  const shareSelected = useCallback(async () => {
    const document = selected;
    setSelected(null);
    if (!document) return;
    await Share.share({ message: document.url }).catch((cause: unknown) =>
      dialog.alert('Partage impossible', errorMessage(cause, 'Le lien n’a pas pu être partagé.')),
    );
  }, [dialog, selected]);

  return {
    documents: visible,
    total: documents.length,
    loading,
    error,
    reload,
    query,
    setQuery,
    filter,
    setFilter,
    filters: FILTERS,
    openDocument,
    selected,
    showActions,
    hideActions,
    openSelected,
    askAboutSelected,
    shareSelected,
  };
}
