import { http } from '@/src/app.module';
import { HttpError, toHttpError } from '@/src/core/http/http-error';

// Passage provisoire à axios : cet adaptateur est réécrit à l'étape suivante.
async function authenticatedRequest<T>(
  url: string,
  init: { method?: string; body?: string; signal?: AbortSignal } = {},
): Promise<T> {
  try {
    const { data } = await http.request<T>({
      url,
      method: init.method ?? 'GET',
      data: init.body,
      signal: init.signal,
    });
    return data;
  } catch (error) {
    throw toHttpError(error);
  }
}
import type {
  ChatAnswer,
  ChatConversation,
  ChatConversationSummary,
  ChatTurn,
  SendChatOptions,
} from '@/src/features/chat/domain/chat.models';
import type { ChatRepository } from '@/src/features/chat/domain/chat.repository';

type ChatOptions = SendChatOptions;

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
  return authenticatedRequest<ChatAnswer>('/chat', {
    method: 'POST',
    body: chatRequestBody(messages, options, options.generateTitle),
    signal: options.signal,
  });
}

export function sendChat(messages: ChatTurn[], options: ChatOptions = {}) {
  return postChat(messages, options).catch((error: unknown) => {
    const isUnsupportedTitleField =
      error instanceof HttpError &&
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

/** Implémentation HTTP du port ChatRepository. */
export const httpChatRepository: ChatRepository = {
  sendChat,
  listChatConversations,
  getChatConversation,
  renameChatConversation,
  deleteChatConversation,
  setChatConversationPinned,
};
