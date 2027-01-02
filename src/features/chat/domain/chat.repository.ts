import type {
  ChatAnswer,
  ChatConversation,
  ChatConversationSummary,
  ChatTurn,
  SendChatOptions,
} from '@/src/features/chat/domain/chat.models';

/** Port du chat : ce dont l'application a besoin, quelle que soit la source (API, hors ligne). */
export type ChatRepository = {
  sendChat(messages: ChatTurn[], options?: SendChatOptions): Promise<ChatAnswer>;
  listChatConversations(): Promise<ChatConversationSummary[]>;
  getChatConversation(conversationId: string): Promise<ChatConversation>;
  renameChatConversation(conversationId: string, title: string): Promise<ChatConversationSummary>;
  deleteChatConversation(conversationId: string): Promise<void>;
  setChatConversationPinned(conversationId: string, pinned: boolean): Promise<ChatConversationSummary>;
};
