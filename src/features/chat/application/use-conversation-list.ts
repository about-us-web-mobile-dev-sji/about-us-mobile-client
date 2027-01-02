import { useCallback, useEffect, useState } from 'react';

import type { ChatConversationSummary } from '@/src/features/chat/domain/chat.models';
import { chatRepository } from '@/src/features/chat/application/chat-repository';
import { sortConversations } from '@/src/features/chat/application/conversation-turns';

/** Historique des conversations du menu latéral, rechargé à chaque ouverture. */
export function useConversationList(visible: boolean) {
  const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    chatRepository
      .listChatConversations()
      .then((items) => {
        if (active) {
          setConversations(items);
          setError(null);
          setLoaded(true);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Impossible de charger l'historique.");
          setLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [reloadCount, visible]);

  const reload = useCallback(() => setReloadCount((current) => current + 1), []);

  /** À la fermeture du menu : la prochaine ouverture repart d'un état de chargement. */
  const reset = useCallback(() => {
    setLoaded(false);
    setError(null);
  }, []);

  const remove = useCallback(async (conversationId: string) => {
    await chatRepository.deleteChatConversation(conversationId);
    setConversations((current) => current.filter((c) => c.id !== conversationId));
  }, []);

  const togglePin = useCallback(async (conversation: ChatConversationSummary) => {
    const updated = await chatRepository.setChatConversationPinned(
      conversation.id,
      !conversation.pinnedAt,
    );
    setConversations((current) =>
      sortConversations(current.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))),
    );
  }, []);

  const rename = useCallback(async (conversationId: string, title: string) => {
    const updated = await chatRepository.renameChatConversation(conversationId, title);
    setConversations((current) =>
      current.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)),
    );
  }, []);

  return {
    conversations,
    loading: visible && !loaded,
    error,
    reload,
    reset,
    remove,
    togglePin,
    rename,
  };
}
