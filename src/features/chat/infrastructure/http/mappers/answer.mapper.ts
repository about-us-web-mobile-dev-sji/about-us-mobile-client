import type { Answer } from '@/src/features/chat/domain/models/answer';
import type { AskRequest } from '@/src/features/chat/domain/ports/chat-assistant.port';
import type { ChatRequestDto } from '@/src/features/chat/infrastructure/http/dto/chat-request.dto';
import type { ChatResponseDto } from '@/src/features/chat/infrastructure/http/dto/chat-response.dto';
import { toSources } from '@/src/features/chat/infrastructure/http/mappers/source.mapper';

export function toChatRequestDto(request: AskRequest, withTitle: boolean): ChatRequestDto {
  return {
    // L'API appelle « model » ce que le domaine appelle « assistant ».
    messages: request.history.map(({ role, content }) => ({
      role: role === 'assistant' ? 'model' : 'user',
      content,
    })),
    ...(request.attachment
      ? { resourceIds: [request.attachment.documentId], resourceName: request.attachment.documentName }
      : {}),
    ...(request.conversationId ? { conversationId: request.conversationId } : {}),
    ...(withTitle ? { generateTitle: true as const } : {}),
    ...(request.replacesMessageId ? { replaceFromMessageId: request.replacesMessageId } : {}),
  };
}

export function toAnswer(dto: ChatResponseDto): Answer {
  return {
    conversationId: dto.conversationId,
    title: dto.title,
    questionMessageId: dto.userMessageId,
    answerMessageId: dto.modelMessageId,
    text: dto.message.content,
    sources: toSources(dto.references),
  };
}
