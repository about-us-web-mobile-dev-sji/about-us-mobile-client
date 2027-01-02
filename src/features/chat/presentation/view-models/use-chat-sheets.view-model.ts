import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Source } from '@/src/features/chat/domain/models/source';
import type { Turn } from '@/src/features/chat/domain/models/turn';

/** Panneaux ouverts par l'écran de conversation : sources d'une réponse, source citée, menu latéral. */
export function useChatSheetsViewModel(turns: Turn[]) {
  const router = useRouter();
  const [sourcesTurnId, setSourcesTurnId] = useState<string | null>(null);
  const [citation, setCitation] = useState<{ source: Source; number: number } | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const openSources = useCallback((turnId: string) => setSourcesTurnId(turnId), []);
  const closeSources = useCallback(() => setSourcesTurnId(null), []);

  /** Appui sur « [2] » dans une réponse : la deuxième source de ce tour. */
  const openCitation = useCallback((turn: Turn, number: number) => {
    const source = turn.sources[number - 1];
    if (source) setCitation({ source, number });
  }, []);
  const closeCitation = useCallback(() => setCitation(null), []);

  /** Ouvre le document d'une source et ferme les panneaux. */
  const openSourceDocument = useCallback(
    (source: Source) => {
      setSourcesTurnId(null);
      setCitation(null);
      if (source.documentId) {
        router.push({ pathname: '/document', params: { resourceId: source.documentId, title: source.documentName } });
      }
    },
    [router],
  );

  const openDrawer = useCallback(() => setDrawerVisible(true), []);
  const closeDrawer = useCallback(() => setDrawerVisible(false), []);

  return {
    sources: turns.find((turn) => turn.id === sourcesTurnId)?.sources ?? [],
    sourcesVisible: sourcesTurnId !== null,
    openSources,
    closeSources,
    citation,
    openCitation,
    closeCitation,
    openSourceDocument,
    drawerVisible,
    openDrawer,
    closeDrawer,
  };
}
