import type { ReferenceDto } from '@/src/features/chat/infrastructure/http/dto/reference.dto';

/** Réponse de POST /chat. */
export type ChatResponseDto = {
  message: { role: 'model'; content: string };
  references?: ReferenceDto[];
  title: string;
  conversationId: string;
  /** Question enregistrée, pour la réécrire ou régénérer sa réponse. */
  questionId: string;
  /** Réponse enregistrée. */
  messageId: string;
  model?: string;
};
