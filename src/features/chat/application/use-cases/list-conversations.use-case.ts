import { sortConversations, type ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';

/** Historique trié : épinglées d'abord, puis les plus récentes. */
export class ListConversations {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute(): Promise<ConversationSummary[]> {
    return sortConversations(await this.conversations.list());
  }
}
