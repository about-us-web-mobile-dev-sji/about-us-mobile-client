import { useCallback, useEffect, useRef, useState } from 'react';

import type { ConversationTurn } from '@/src/features/chat/domain/chat.models';
import { chatRepository } from '@/src/features/chat/application/chat-repository';
import {
  buildChatMessages,
  createTurn,
  referencesToSources,
  restoreTurns,
} from '@/src/features/chat/application/conversation-turns';

type ConversationLoadError = {
  conversationId: string;
  message: string;
};

type InitialConversation = {
  question?: string;
  documentId?: string;
  documentName?: string;
  conversationId?: string;
};

/**
 * État d'une conversation : chargement de l'historique, envoi des questions,
 * relance, modification, arrêt, titre, épinglage et suppression.
 * L'écran ne garde que l'état d'affichage (menus, feuilles, défilement).
 */
export function useConversation(initial: InitialConversation) {
  const initialQuestion = initial.question ?? '';
  const initialConversationId = initial.conversationId;
  const [turns, setTurns] = useState<ConversationTurn[]>(() =>
    initialQuestion && !initialConversationId
      ? [createTurn(initialQuestion, initial.documentId, initial.documentName)]
      : [],
  );
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [conversationTitle, setConversationTitle] = useState('');
  const [loadedConversationId, setLoadedConversationId] = useState<string>();
  const [historyError, setHistoryError] = useState<ConversationLoadError | null>(null);
  const [historyLoadAttempt, setHistoryLoadAttempt] = useState(0);
  const [pinned, setPinned] = useState(false);
  const requestController = useRef<AbortController | null>(null);
  const titleWasEdited = useRef(false);
  const titleHasBeenGenerated = useRef(false);
  const activeConversationId = initialConversationId ?? conversationId;
  const currentHistoryError =
    historyError && historyError.conversationId === initialConversationId
      ? historyError.message
      : null;
  const historyLoading = Boolean(
    initialConversationId &&
      loadedConversationId !== initialConversationId &&
      !currentHistoryError,
  );
  const activeTurn = turns[turns.length - 1];

  useEffect(() => {
    if (!initialConversationId) return;
    let active = true;

    chatRepository
      .getChatConversation(initialConversationId)
      .then((conversation) => {
        if (!active) return;
        titleWasEdited.current = false;
        titleHasBeenGenerated.current = true;
        setConversationTitle(conversation.title);
        setPinned(Boolean(conversation.pinnedAt));
        setTurns(restoreTurns(conversation.messages));
        setLoadedConversationId(initialConversationId);
      })
      .catch((cause: unknown) => {
        if (active) {
          setHistoryError({
            conversationId: initialConversationId,
            message:
              cause instanceof Error
                ? cause.message
                : 'Impossible de charger cette conversation.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [historyLoadAttempt, initialConversationId]);

  useEffect(() => {
    if (
      !activeTurn ||
      activeTurn.phase !== 'searching' ||
      historyLoading ||
      currentHistoryError
    ) {
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;
    const messages = buildChatMessages(turns, activeTurn, Boolean(activeConversationId));

    chatRepository
      .sendChat(messages, {
        conversationId: activeConversationId,
        resourceId: activeTurn.resourceId,
        resourceName: activeTurn.resourceName,
        replaceFromMessageId: activeTurn.replaceFromMessageId,
        signal: controller.signal,
        generateTitle:
          turns.length === 1 &&
          !titleWasEdited.current &&
          !titleHasBeenGenerated.current,
      })
      .then((response) => {
        setConversationId(response.conversationId);
        if (response.title && !titleWasEdited.current) {
          titleHasBeenGenerated.current = true;
          setConversationTitle(response.title);
        }
        setTurns((current) =>
          current.map((turn) =>
            turn.id === activeTurn.id
              ? {
                  ...turn,
                  userMessageId: response.userMessageId,
                  modelMessageId: response.modelMessageId,
                  replaceFromMessageId: undefined,
                  answer: response.message.content,
                  answerCreatedAt: new Date().toISOString(),
                  sources: referencesToSources(response.references),
                  phase: 'done',
                }
              : turn,
          ),
        );
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setTurns((current) =>
          current.map((turn) =>
            turn.id === activeTurn.id
              ? {
                  ...turn,
                  error:
                    cause instanceof Error
                      ? cause.message
                      : 'La réponse n’a pas pu être chargée.',
                  phase: 'error',
                }
              : turn,
          ),
        );
      });

    return () => {
      controller.abort();
      if (requestController.current === controller) requestController.current = null;
    };
  }, [
    activeTurn,
    activeConversationId,
    currentHistoryError,
    historyLoading,
    initialConversationId,
    turns,
  ]);

  const retryHistory = useCallback(() => {
    setHistoryError(null);
    setLoadedConversationId(undefined);
    setHistoryLoadAttempt((current) => current + 1);
  }, []);

  const ask = useCallback((text: string, resourceId?: string, resourceName?: string) => {
    setTurns((current) => [...current, createTurn(text, resourceId, resourceName)]);
  }, []);

  const stop = useCallback(() => {
    requestController.current?.abort();
    if (activeTurn) {
      setTurns((current) =>
        current.map((turn) =>
          turn.id === activeTurn.id ? { ...turn, phase: 'stopped' } : turn,
        ),
      );
    }
  }, [activeTurn]);

  const retryTurn = useCallback((turnId: string) => {
    setTurns((current) =>
      current.map((turn) =>
        turn.id === turnId ? { ...turn, phase: 'searching', error: undefined } : turn,
      ),
    );
  }, []);

  const regenerateTurn = useCallback((turnId: string) => {
    requestController.current?.abort();
    setTurns((current) => {
      const index = current.findIndex((turn) => turn.id === turnId);
      if (index === -1) return current;
      const base = current[index];
      if (!base.userMessageId) return current; // cannot safely replace without a persisted id
      const next = current.slice(0, index);
      next.push({
        ...base,
        replaceFromMessageId: base.userMessageId,
        answer: '',
        answerCreatedAt: undefined,
        sources: [],
        phase: 'searching',
        error: undefined,
      });
      return next;
    });
  }, []);

  const canEditTurn = useCallback(
    (turn: ConversationTurn) =>
      turn.phase !== 'searching' &&
      (Boolean(turn.userMessageId) || (turn.phase === 'error' && turn.id === activeTurn?.id)),
    [activeTurn],
  );

  const editTurn = useCallback((turnId: string, text: string) => {
    requestController.current?.abort();
    setTurns((current) => {
      const index = current.findIndex((turn) => turn.id === turnId);
      if (index === -1) return current;
      const base = current[index];
      return [
        ...current.slice(0, index),
        {
          ...base,
          question: text,
          questionCreatedAt: new Date().toISOString(),
          replaceFromMessageId: base.userMessageId,
          answer: '',
          answerCreatedAt: undefined,
          sources: [],
          phase: 'searching' as const,
          error: undefined,
        },
      ];
    });
  }, []);

  /** La conversation a pu être épinglée ou renommée depuis le menu latéral. */
  const refreshSummary = useCallback(() => {
    void chatRepository
      .listChatConversations()
      .then((items) => {
        const current = items.find((item) => item.id === activeConversationId);
        if (!current) return;
        setPinned(Boolean(current.pinnedAt));
        setConversationTitle(current.title);
      })
      .catch(() => {});
  }, [activeConversationId]);

  const togglePin = useCallback(async () => {
    if (!activeConversationId) return;
    const conversation = await chatRepository.setChatConversationPinned(
      activeConversationId,
      !pinned,
    );
    setPinned(Boolean(conversation.pinnedAt));
  }, [activeConversationId, pinned]);

  const rename = useCallback(
    async (title: string) => {
      if (!activeConversationId) return;
      const conversation = await chatRepository.renameChatConversation(activeConversationId, title);
      titleWasEdited.current = true;
      setConversationTitle(conversation.title);
    },
    [activeConversationId],
  );

  const remove = useCallback(async () => {
    if (!activeConversationId) return;
    await chatRepository.deleteChatConversation(activeConversationId);
    requestController.current?.abort();
  }, [activeConversationId]);

  return {
    turns,
    activeTurn,
    activeConversationId,
    conversationTitle,
    pinned,
    historyLoading,
    historyError: currentHistoryError,
    retryHistory,
    ask,
    stop,
    retryTurn,
    regenerateTurn,
    canEditTurn,
    editTurn,
    refreshSummary,
    togglePin,
    rename,
    remove,
  };
}
