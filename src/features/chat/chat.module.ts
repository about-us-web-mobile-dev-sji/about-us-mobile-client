import type { AxiosInstance } from 'axios';

import { AskQuestion } from '@/src/features/chat/application/use-cases/ask-question.use-case';
import { DeleteConversation } from '@/src/features/chat/application/use-cases/delete-conversation.use-case';
import { ListConversations } from '@/src/features/chat/application/use-cases/list-conversations.use-case';
import { LoadConversation } from '@/src/features/chat/application/use-cases/load-conversation.use-case';
import { RenameConversation } from '@/src/features/chat/application/use-cases/rename-conversation.use-case';
import { TogglePinConversation } from '@/src/features/chat/application/use-cases/toggle-pin-conversation.use-case';
import { AxiosChatAssistant } from '@/src/features/chat/infrastructure/http/axios-chat-assistant';
import { AxiosConversationRepository } from '@/src/features/chat/infrastructure/http/axios-conversation.repository';

/** Composition de la feature chat : branche les adaptateurs sur les cas d'usage. */
export function createChatModule({ http }: { http: AxiosInstance }) {
  const assistant = new AxiosChatAssistant(http);
  const conversations = new AxiosConversationRepository(http);
  return {
    askQuestion: new AskQuestion(assistant),
    loadConversation: new LoadConversation(conversations),
    listConversations: new ListConversations(conversations),
    renameConversation: new RenameConversation(conversations),
    deleteConversation: new DeleteConversation(conversations),
    togglePinConversation: new TogglePinConversation(conversations),
  };
}

export type ChatModule = ReturnType<typeof createChatModule>;
