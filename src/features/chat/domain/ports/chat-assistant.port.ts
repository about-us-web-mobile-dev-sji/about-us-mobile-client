import type { Answer } from '@/src/features/chat/domain/models/answer';
import type { HistoryMessage } from '@/src/features/chat/domain/models/chat-history';
import type { Attachment } from '@/src/features/chat/domain/models/turn';

export type AskRequest = {
  history: HistoryMessage[];
  conversationId?: string;
  attachment?: Attachment;
  replacesMessageId?: string;
  /** Demande un titre pour une nouvelle conversation. */
  generateTitle: boolean;
  signal?: AbortSignal;
};

/** Port vers l'assistant qui répond aux questions. */
export interface ChatAssistant {
  ask(request: AskRequest): Promise<Answer>;
}
