import type { Message } from '@/src/features/offline/domain/models/offline.models';

/** Port d'envoi au serveur d'un message écrit hors ligne (à brancher sur le chat). */
export interface MessageSender {
  send(message: Message): Promise<void>;
}
