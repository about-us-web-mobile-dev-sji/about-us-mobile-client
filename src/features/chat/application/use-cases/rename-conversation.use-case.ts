import { EmptyTitleError } from '@/src/features/chat/domain/errors/empty-title.error';
import type { ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';

export class RenameConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  execute(conversationId: string, title: string): Promise<ConversationSummary> {
    const cleanTitle = title.trim();
    if (!cleanTitle) return Promise.reject(new EmptyTitleError());
    return this.conversations.rename(conversationId, cleanTitle);
  }
}
