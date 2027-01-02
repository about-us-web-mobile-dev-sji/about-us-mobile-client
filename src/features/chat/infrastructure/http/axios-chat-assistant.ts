import type { AxiosInstance } from 'axios';

import { HttpError, toHttpError } from '@/src/core/http/http-error';
import type { Answer } from '@/src/features/chat/domain/models/answer';
import type { AskRequest, ChatAssistant } from '@/src/features/chat/domain/ports/chat-assistant.port';
import type { ChatResponseDto } from '@/src/features/chat/infrastructure/http/dto/chat-response.dto';
import { toAnswer, toChatRequestDto } from '@/src/features/chat/infrastructure/http/mappers/answer.mapper';

/** Un serveur plus ancien refuse le champ `generateTitle` (400 « should not exist »). */
function rejectsTitleField(error: Error): boolean {
  return (
    error instanceof HttpError &&
    error.status === 400 &&
    /generateTitle/i.test(error.message) &&
    /(should not exist|unknown|not allowed)/i.test(error.message)
  );
}

/** Adaptateur HTTP du port ChatAssistant : POST /chat. */
export class AxiosChatAssistant implements ChatAssistant {
  constructor(private readonly http: AxiosInstance) {}

  async ask(request: AskRequest): Promise<Answer> {
    try {
      return await this.post(request, request.generateTitle);
    } catch (error) {
      if (!request.generateTitle || !rejectsTitleField(error as Error)) throw error;
      return this.post(request, false);
    }
  }

  private async post(request: AskRequest, withTitle: boolean): Promise<Answer> {
    try {
      const { data } = await this.http.post<ChatResponseDto>('/chat', toChatRequestDto(request, withTitle), {
        signal: request.signal,
      });
      return toAnswer(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }
}
