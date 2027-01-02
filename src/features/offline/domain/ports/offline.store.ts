import type { Message } from '@/src/features/offline/domain/models/offline.models';

/** Port vers les données gardées sur l'appareil pour le mode hors ligne. */
export interface OfflineStore {
  getPendingMessages(): Promise<Message[]>;
  markMessageSent(messageId: string): Promise<void>;
  markMessageFailed(messageId: string): Promise<void>;
}
