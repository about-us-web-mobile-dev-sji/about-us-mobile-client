import type { ReferenceDto } from '@/src/features/chat/infrastructure/http/dto/reference.dto';

/** Conversation telle que l'API la renvoie : élément de GET /chat/conversations, et réponse des PATCH. */
export type ConversationSummaryDto = {
  id: string;
  title: string;
  createdAt?: string;
  updatedAt: string;
  pinnedAt?: string | null;
};

/** Réponse de GET /chat/conversations : une page de conversations. */
export type ConversationPageDto = {
  items: ConversationSummaryDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/** Message enregistré ; la pièce jointe est dans les paramètres de la question. */
export type SavedMessageDto = {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  saved?: boolean;
  params?: { resourceIds?: string[]; resourceName?: string };
  references?: (ReferenceDto & { available?: boolean })[];
};

/** Réponse de GET /chat/conversations/:id. */
export type ConversationDto = {
  conversation: ConversationSummaryDto;
  messages: SavedMessageDto[];
};
