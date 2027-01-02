import { useCallback, useEffect, useRef, useState } from 'react';

import { chatModule } from '@/src/app.module';
import {
  canEditTurn,
  completeTurn,
  failTurn,
  regenerateTurn,
  replaceTurnAndDropFollowing,
  retryTurn,
  rewriteTurn,
  startTurn,
  stopTurn,
  updateTurn,
  type Attachment,
  type Turn,
} from '@/src/features/chat/domain/models/turn';

type Summary = { title: string; isPinned: boolean };

type Start = {
  /** Question posée depuis l'écran d'accueil. */
  question?: string;
  attachment?: Attachment;
  /** Conversation rouverte depuis l'historique. */
  conversationId?: string;
};

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/**
 * Déroulé d'une conversation : chargement de l'historique, envoi de la dernière
 * question en attente, arrêt, relance, régénération et modification.
 */
export function useConversationViewModel(start: Start) {
  const [turns, setTurns] = useState<Turn[]>(() =>
    start.question && !start.conversationId ? [startTurn(start.question, start.attachment)] : [],
  );
  const [conversationId, setConversationId] = useState(start.conversationId);
  const [summary, setSummary] = useState<Summary>({ title: '', isPinned: false });
  const [historyLoading, setHistoryLoading] = useState(Boolean(start.conversationId));
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyAttempt, setHistoryAttempt] = useState(0);
  const request = useRef<AbortController | null>(null);
  /** Titre renommé par l'utilisateur : les titres du serveur ne le remplacent plus. */
  const titleEdited = useRef(false);
  /** Le serveur a déjà donné un titre : on ne lui en redemande pas. */
  const titleGenerated = useRef(false);
  const lastTurn = turns[turns.length - 1];

  // Conversation rouverte : on charge ses tours.
  useEffect(() => {
    const id = start.conversationId;
    if (!id) return;
    let active = true;
    chatModule.loadConversation
      .execute(id)
      .then((conversation) => {
        if (!active) return;
        titleEdited.current = false;
        titleGenerated.current = true;
        setSummary({ title: conversation.title, isPinned: conversation.isPinned });
        setTurns(conversation.turns);
        setHistoryLoading(false);
      })
      .catch((error: unknown) => {
        if (active) setHistoryError(message(error, 'Impossible de charger cette conversation.'));
      });
    return () => {
      active = false;
    };
  }, [historyAttempt, start.conversationId]);

  // Dernière question en attente : on l'envoie.
  useEffect(() => {
    if (!lastTurn || lastTurn.status !== 'pending' || historyLoading || historyError) return;
    const controller = new AbortController();
    request.current = controller;

    chatModule.askQuestion
      .execute({
        turns,
        conversationId,
        titleIsSettled: titleEdited.current || titleGenerated.current,
        signal: controller.signal,
      })
      .then((answer) => {
        setConversationId(answer.conversationId);
        if (answer.title && !titleEdited.current) {
          titleGenerated.current = true;
          setSummary((current) => ({ ...current, title: answer.title ?? current.title }));
        }
        setTurns((current) => updateTurn(current, lastTurn.id, (turn) => completeTurn(turn, answer)));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const text = message(error, 'La réponse n’a pas pu être chargée.');
        setTurns((current) => updateTurn(current, lastTurn.id, (turn) => failTurn(turn, text)));
      });

    return () => {
      controller.abort();
      if (request.current === controller) request.current = null;
    };
  }, [conversationId, historyError, historyLoading, lastTurn, turns]);

  const retryHistory = useCallback(() => {
    setHistoryError(null);
    setHistoryLoading(true);
    setHistoryAttempt((attempt) => attempt + 1);
  }, []);

  const ask = useCallback((question: string, attachment?: Attachment) => {
    setTurns((current) => [...current, startTurn(question, attachment)]);
  }, []);

  const stop = useCallback(() => {
    request.current?.abort();
    if (lastTurn) setTurns((current) => updateTurn(current, lastTurn.id, stopTurn));
  }, [lastTurn]);

  const retry = useCallback((turnId: string) => {
    setTurns((current) => updateTurn(current, turnId, retryTurn));
  }, []);

  const regenerate = useCallback((turnId: string) => {
    request.current?.abort();
    setTurns((current) => {
      const turn = current.find((item) => item.id === turnId);
      const next = turn && regenerateTurn(turn);
      return next ? replaceTurnAndDropFollowing(current, turnId, next) : current;
    });
  }, []);

  const rewrite = useCallback((turnId: string, question: string) => {
    request.current?.abort();
    setTurns((current) => {
      const turn = current.find((item) => item.id === turnId);
      return turn ? replaceTurnAndDropFollowing(current, turnId, rewriteTurn(turn, question)) : current;
    });
  }, []);

  const canEdit = useCallback((turn: Turn) => canEditTurn(turn, turn.id === lastTurn?.id), [lastTurn]);

  /** Titre ou épinglage changés ailleurs (menu latéral, renommage). */
  const applySummary = useCallback((next: Partial<Summary>, { renamedByUser = false } = {}) => {
    if (renamedByUser) titleEdited.current = true;
    setSummary((current) => ({ ...current, ...next }));
  }, []);

  /** Annule la requête en cours (avant suppression de la conversation). */
  const cancelPending = useCallback(() => request.current?.abort(), []);

  return {
    turns,
    lastTurn,
    conversationId,
    summary,
    historyLoading: historyLoading && !historyError,
    historyError,
    retryHistory,
    ask,
    stop,
    retry,
    regenerate,
    rewrite,
    canEdit,
    applySummary,
    cancelPending,
  };
}

export type ConversationViewModel = ReturnType<typeof useConversationViewModel>;
