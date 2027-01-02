import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { Attachment } from '@/src/features/chat/domain/models/turn';
import { useDrawerVisibility } from '@/src/features/chat/presentation/hooks/use-drawer-visibility';
import { useComposerViewModel } from '@/src/features/chat/presentation/view-models/use-composer.view-model';

export const SUGGESTIONS = ['Conditions de passage en ING5', 'Résumer le règlement'];

/** Accueil du chat : une question (tapée ou suggérée) ouvre une nouvelle conversation. */
export function useNewChatViewModel() {
  const router = useRouter();
  const drawer = useDrawerVisibility();

  const openChat = useCallback(
    (question: string, attachment?: Attachment) => {
      router.push({
        pathname: '/chat',
        params: {
          question,
          document: attachment?.documentId ?? '',
          documentName: attachment?.documentName ?? '',
        },
      });
    },
    [router],
  );

  const composer = useComposerViewModel(openChat);

  return { drawer, composer, suggestions: SUGGESTIONS, askSuggestion: composer.send };
}
