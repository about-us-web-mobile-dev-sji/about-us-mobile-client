import type { ReferenceDto } from '@/src/features/chat/infrastructure/http/dto/reference.dto';

/** Élément de GET /chat/conversations, et réponse des PATCH. */
export type ConversationSummaryDto = {
  id: string;
  title: string;
  updatedAt: string;
  pinnedAt?: string | null;
};

export type SavedMessageDto = {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  resourceId?: string;
  resourceName?: string;
  sources?: ReferenceDto[];
};

/** Réponse de GET /chat/conversations/:id. */
export type ConversationDto = ConversationSummaryDto & {
  createdAt: string;
  messages: SavedMessageDto[];
};
