import type { Conversation, ConversationSummary } from '@/src/features/chat/domain/models/conversation';

/** Port vers l'historique des conversations de l'utilisateur. */
export interface ConversationRepository {
  list(): Promise<ConversationSummary[]>;
  get(conversationId: string): Promise<Conversation>;
  rename(conversationId: string, title: string): Promise<ConversationSummary>;
  remove(conversationId: string): Promise<void>;
  setPinned(conversationId: string, pinned: boolean): Promise<ConversationSummary>;
}
