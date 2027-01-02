import type { AxiosInstance } from 'axios';

import { toHttpError } from '@/src/core/http/http-error';
import type { Conversation, ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ConversationRepository } from '@/src/features/chat/domain/ports/conversation.repository';
import type {
  ConversationDto,
  ConversationPageDto,
  ConversationSummaryDto,
} from '@/src/features/chat/infrastructure/http/dto/conversation.dto';
import {
  toConversation,
  toConversationSummary,
} from '@/src/features/chat/infrastructure/http/mappers/conversation.mapper';

const MAX_PAGE_SIZE = 100;

const path = (conversationId: string) => `/chat/conversations/${encodeURIComponent(conversationId)}`;

/** Adaptateur HTTP du port ConversationRepository : /chat/conversations. */
export class AxiosConversationRepository implements ConversationRepository {
  constructor(private readonly http: AxiosInstance) {}

  async list(): Promise<ConversationSummary[]> {
    try {
      // L'API pagine (20 par défaut) : on demande la page maximale qu'elle accepte.
      const { data } = await this.http.get<ConversationPageDto>('/chat/conversations', {
        params: { limit: MAX_PAGE_SIZE },
      });
      return data.items.map(toConversationSummary);
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async get(conversationId: string): Promise<Conversation> {
    try {
      const { data } = await this.http.get<ConversationDto>(path(conversationId));
      return toConversation(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async rename(conversationId: string, title: string): Promise<ConversationSummary> {
    try {
      const { data } = await this.http.patch<ConversationSummaryDto>(path(conversationId), { title });
      return toConversationSummary(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async remove(conversationId: string): Promise<void> {
    try {
      await this.http.delete(path(conversationId));
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async setPinned(conversationId: string, pinned: boolean): Promise<ConversationSummary> {
    try {
      const { data } = await this.http.patch<ConversationSummaryDto>(`${path(conversationId)}/pin`, { pinned });
      return toConversationSummary(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }
}
