import { useCallback, useEffect, useState } from 'react';

import type { SchoolResource } from '@/src/features/documents/domain/school-resource';
import { documentsRepository } from '@/src/features/documents/application/documents-repository';

function errorMessage(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}

/** Liste des documents de l'école (écran Documents). */
export function useSchoolResources() {
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    documentsRepository
      .listSchoolResources()
      .then(setDocuments)
      .catch((cause: unknown) => {
        setError(errorMessage(cause, 'Impossible de charger les documents.'));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    documentsRepository
      .listSchoolResources()
      .then((resources) => {
        if (active) setDocuments(resources);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause, 'Impossible de charger les documents.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { documents, loading, error, reload };
}

/** Recherche dans la médiathèque, relancée 250 ms après la dernière frappe. */
export function useResourceSearch() {
  const [query, setQueryState] = useState('');
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      documentsRepository
        .listSchoolResources(query)
        .then((resources) => {
          if (active) setDocuments(resources);
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(errorMessage(cause, 'Impossible de rechercher dans la médiathèque.'));
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, refresh]);

  const setQuery = useCallback((value: string) => {
    setLoading(true);
    setError(null);
    setQueryState(value);
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefresh((value) => value + 1);
  }, []);

  return { query, setQuery, documents, loading, error, retry };
}

/** Lien d'un document ; s'il n'est pas fourni, on le cherche dans la médiathèque. */
export function useResourceUrl(resourceId?: string, initialUrl?: string) {
  const [resourceUrl, setResourceUrl] = useState(initialUrl || '');
  const [resourceError, setResourceError] = useState<string | null>(null);

  useEffect(() => {
    if (!resourceId || resourceUrl) return;
    let active = true;
    documentsRepository
      .listSchoolResources()
      .then((resources) => {
        const resource = resources.find((item) => item.id === resourceId);
        if (!resource) throw new Error('Ce document est introuvable dans la médiathèque.');
        if (active) setResourceUrl(resource.url);
      })
      .catch((cause: unknown) => {
        if (active) setResourceError(errorMessage(cause, 'Impossible de charger ce document.'));
      });
    return () => {
      active = false;
    };
  }, [resourceId, resourceUrl]);

  return { resourceUrl, resourceError };
}

/** Feuille « joindre un document » : charge la liste à chaque ouverture. */
export function useDocumentPicker() {
  const [visible, setVisible] = useState(false);
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    documentsRepository
      .listSchoolResources()
      .then((resources) => {
        if (active) setDocuments(resources);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause, 'Impossible de charger les documents.'));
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
