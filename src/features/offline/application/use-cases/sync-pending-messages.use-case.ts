import type { MessageSender } from '@/src/features/offline/domain/ports/message.sender';
import type { OfflineStore } from '@/src/features/offline/domain/ports/offline.store';

export type SyncResult = { sent: number; failed: string[] };

/**
 * Envoie les messages écrits hors ligne, un par un. Un échec marque le message
 * en erreur sans arrêter les suivants. Deux synchronisations ne se chevauchent pas.
 */
export class SyncPendingMessages {
  private running: Promise<SyncResult> | null = null;

  constructor(
    private readonly store: OfflineStore,
    private readonly sender: MessageSender,
  ) {}

  execute(): Promise<SyncResult> {
    this.running ??= this.run().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async run(): Promise<SyncResult> {
    const result: SyncResult = { sent: 0, failed: [] };
    for (const message of await this.store.getPendingMessages()) {
      try {
        await this.sender.send(message);
        await this.store.markMessageSent(message.id);
        result.sent += 1;
      } catch {
        await this.store.markMessageFailed(message.id);
        result.failed.push(message.id);
      }
    }
    return result;
  }
}
