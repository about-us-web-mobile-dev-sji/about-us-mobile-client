import type { ChatRepository } from '@/src/features/chat/domain/chat.repository';
import { httpChatRepository } from '@/src/features/chat/infrastructure/chat.api';

// Seul endroit qui choisit l'implémentation du port (HTTP aujourd'hui, hors ligne plus tard).
export const chatRepository: ChatRepository = httpChatRepository;
