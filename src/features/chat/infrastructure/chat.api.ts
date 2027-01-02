import { ApiError } from '@/src/core/api/client';
import { authenticatedRequest } from '@/src/core/api/authenticated-request';

export type ChatReference = {
  resourceId: string;
  espaceId: string;
  version: number;
  page: number;
  text: string;
  nom?: string;
};

export type ChatTurn = {
  role: 'user' | 'model';
  content: string;
};

export type SavedChatMessage = {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  resourceId?: string;
  resourceName?: string;
  sources?: ChatReference[];
};

export type ChatConversationSummary = {
  id: string;
  title: string;
  updatedAt: string;
  pinnedAt?: string | null;
};

export type ChatConversation = ChatConversationSummary & {
  createdAt: string;
  messages: SavedChatMessage[];
};

type ChatResponse = {
  message: { role: 'model'; content: string };
  references?: ChatReference[];
  title?: string;
  conversationId: string;
  userMessageId: string;
  modelMessageId: string;
};

type ChatOptions = {
  resourceId?: string;
  resourceName?: string;
  conversationId?: string;
  signal?: AbortSignal;
  generateTitle?: boolean;
  replaceFromMessageId?: string;
};

function chatRequestBody(
  messages: ChatTurn[],
  options: ChatOptions,
  generateTitle = false,
) {
  return JSON.stringify({
    messages,
    ...(options.resourceId ? { resourceIds: [options.resourceId] } : {}),
    ...(options.resourceName ? { resourceName: options.resourceName } : {}),
    ...(options.conversationId ? { conversationId: options.conversationId } : {}),
    ...(generateTitle ? { generateTitle: true } : {}),
    ...(options.replaceFromMessageId
      ? { replaceFromMessageId: options.replaceFromMessageId }
      : {}),
  });
}

function postChat(messages: ChatTurn[], options: ChatOptions) {
  return authenticatedRequest<ChatResponse>('/chat', {
    method: 'POST',
    body: chatRequestBody(messages, options, options.generateTitle),
    signal: options.signal,
  });
}

export function sendChat(messages: ChatTurn[], options: ChatOptions = {}) {
  return postChat(messages, options).catch((error: unknown) => {
    const isUnsupportedTitleField =
      error instanceof ApiError &&
      error.status === 400 &&
      /generateTitle/i.test(error.message) &&
      /(should not exist|unknown|not allowed)/i.test(error.message);

    if (!options.generateTitle || !isUnsupportedTitleField) throw error;

    return postChat(messages, { ...options, generateTitle: false });
  });
}

export function listChatConversations() {
  return authenticatedRequest<ChatConversationSummary[]>('/chat/conversations');
}

export function getChatConversation(conversationId: string) {
  return authenticatedRequest<ChatConversation>(
    `/chat/conversations/${encodeURIComponent(conversationId)}`,
  );
}

export function renameChatConversation(conversationId: string, title: string) {
  return authenticatedRequest<ChatConversationSummary>(
    `/chat/conversations/${encodeURIComponent(conversationId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    },
  );
}

export function deleteChatConversation(conversationId: string) {
  return authenticatedRequest<void>(
    `/chat/conversations/${encodeURIComponent(conversationId)}`,
    { method: 'DELETE' },
  );
}

export function setChatConversationPinned(conversationId: string, pinned: boolean) {
  return authenticatedRequest<ChatConversationSummary>(
    `/chat/conversations/${encodeURIComponent(conversationId)}/pin`,
    {
      method: 'PATCH',
      body: JSON.stringify({ pinned }),
    },
  );
}
