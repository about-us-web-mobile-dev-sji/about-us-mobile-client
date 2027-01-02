import type { Conversation } from '@/src/features/chat/domain/models/conversation';
import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';

export class LoadConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  execute(conversationId: string): Promise<Conversation> {
    return this.conversations.get(conversationId);
  }
}
