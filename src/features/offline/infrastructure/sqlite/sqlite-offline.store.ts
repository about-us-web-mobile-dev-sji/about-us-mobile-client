import type { Message } from '@/src/features/offline/domain/models/offline.models';
import type { OfflineStore } from '@/src/features/offline/domain/ports/offline.store';
import { localDatabase } from '@/src/features/offline/infrastructure/local-database';

/** Adaptateur SQLite du port OfflineStore (base locale about-us.db). */
export class SqliteOfflineStore implements OfflineStore {
  getPendingMessages(): Promise<Message[]> {
    return localDatabase.getPendingMessages();
  }

  markMessageSent(messageId: string): Promise<void> {
    return localDatabase.updateMessageStatus(messageId, 'sent');
  }

  markMessageFailed(messageId: string): Promise<void> {
    return localDatabase.updateMessageStatus(messageId, 'error');
  }
}
