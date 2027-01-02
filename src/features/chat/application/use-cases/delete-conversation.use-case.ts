import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';

export class DeleteConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  execute(conversationId: string): Promise<void> {
    return this.conversations.remove(conversationId);
  }
}
