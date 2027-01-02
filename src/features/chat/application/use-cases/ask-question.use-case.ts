import type { Answer } from '@/src/features/chat/domain/models/answer';
import { buildHistory } from '@/src/features/chat/domain/models/chat-history';
import type { Turn } from '@/src/features/chat/domain/models/turn';
import type { ChatAssistant } from '@/src/features/chat/domain/ports/chat-assistant.port';

export type AskQuestionInput = {
  /** Tous les tours affichés ; le dernier est la question posée. */
  turns: Turn[];
  conversationId?: string;
  /** Vrai si l'utilisateur a renommé la conversation ou si le serveur a déjà donné un titre. */
  titleIsSettled: boolean;
  signal?: AbortSignal;
};

/** Envoie la dernière question à l'assistant et renvoie sa réponse. */
export class AskQuestion {
  constructor(private readonly assistant: ChatAssistant) {}

  execute({ turns, conversationId, titleIsSettled, signal }: AskQuestionInput): Promise<Answer> {
    const current = turns[turns.length - 1];
    if (!current) return Promise.reject(new Error('Aucune question à envoyer.'));
    return this.assistant.ask({
      history: buildHistory(turns, current, Boolean(conversationId)),
      conversationId,
      attachment: current.attachment,
      replacesMessageId: current.replacesMessageId,
      generateTitle: turns.length === 1 && !titleIsSettled,
      signal,
    });
  }
}
