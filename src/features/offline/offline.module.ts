import { SyncPendingMessages } from '@/src/features/offline/application/use-cases/sync-pending-messages.use-case';
import type { MessageSender } from '@/src/features/offline/domain/ports/message.sender';
import { SqliteOfflineStore } from '@/src/features/offline/infrastructure/sqlite/sqlite-offline.store';

/**
 * Composition de la feature offline. Pas encore appelée par src/app.module.ts :
 * le mode hors ligne n'est branché à aucun écran.
 */
export function createOfflineModule({ sender }: { sender: MessageSender }) {
  return { syncPendingMessages: new SyncPendingMessages(new SqliteOfflineStore(), sender) };
}
