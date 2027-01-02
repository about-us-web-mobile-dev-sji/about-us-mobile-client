import type { ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';

/** Épingle une conversation qui ne l'est pas, et inversement. */
export class TogglePinConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  execute(conversationId: string, isPinned: boolean): Promise<ConversationSummary> {
    return this.conversations.setPinned(conversationId, !isPinned);
  }
}
