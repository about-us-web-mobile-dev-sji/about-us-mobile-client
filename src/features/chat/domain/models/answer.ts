import type { Source } from '@/src/features/chat/domain/models/source';

/** Réponse de l'assistant à une question. */
export type Answer = {
  conversationId: string;
  /** Titre proposé pour une nouvelle conversation. */
  title?: string;
  questionMessageId: string;
  answerMessageId: string;
  text: string;
  sources: Source[];
};
