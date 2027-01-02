import type { Conversation, ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { Turn } from '@/src/features/chat/domain/models/turn';
import type {
  ConversationDto,
  ConversationSummaryDto,
  SavedMessageDto,
} from '@/src/features/chat/infrastructure/http/dto/conversation.dto';
import { toSources } from '@/src/features/chat/infrastructure/http/mappers/source.mapper';

export function toConversationSummary(dto: ConversationSummaryDto): ConversationSummary {
  return { id: dto.id, title: dto.title, updatedAt: dto.updatedAt, isPinned: Boolean(dto.pinnedAt) };
}

/** Regroupe les messages enregistrés en tours : chaque réponse suit sa question. */
function toTurns(messages: SavedMessageDto[]): Turn[] {
  const turns: Turn[] = [];
  for (const message of messages) {
    if (message.role === 'user') {
      turns.push({
        id: message.id,
        questionMessageId: message.id,
        question: message.content,
        askedAt: message.createdAt,
        answer: '',
        sources: [],
        status: 'answered',
        attachment:
          message.resourceId
            ? { documentId: message.resourceId, documentName: message.resourceName ?? 'Document' }
            : undefined,
      });
      continue;
    }
    const turn = turns[turns.length - 1];
    if (!turn) continue;
    turn.answerMessageId = message.id;
    turn.answer = message.content;
    turn.answeredAt = message.createdAt;
    turn.sources = toSources(message.sources);
  }
  return turns;
}

export function toConversation(dto: ConversationDto): Conversation {
  return { ...toConversationSummary(dto), turns: toTurns(dto.messages) };
}
