import { localDatabase } from '@/src/features/offline/infrastructure/local-database';
import type { Message } from '@/src/features/offline/domain/models/offline.models';

export type QueuedMessage = {
  id: string;
  conversationId: string;
  content: string;
  attachments?: string[];
  createdAt: number;
};

class OfflineQueueService {
  private processing = false;

  /**
   * Ajouter un message à la file d'attente (marqué comme pending)
   */
  async queueMessage(message: QueuedMessage): Promise<void> {
    try {
      await localDatabase.saveMessage({
        id: message.id,
        conversationId: message.conversationId,
        role: 'user',
        content: message.content,
        createdAt: message.createdAt,
        status: 'pending',
      });

      console.log('[OfflineQueueService] Message queued:', message.id);
    } catch (error) {
      console.error('[OfflineQueueService] Failed to queue message:', error);
      throw error;
    }
  }

  /**
   * Récupérer tous les messages en attente
   */
  async getPendingMessages(): Promise<Message[]> {
    try {
      return await localDatabase.getPendingMessages();
    } catch (error) {
      console.error('[OfflineQueueService] Failed to get pending messages:', error);
      return [];
    }
  }

  /**
   * Traiter la file d'attente (envoyer les messages au backend)
   */
  async processQueue(
    sendFunction: (message: Message) => Promise<void>,
  ): Promise<void> {
    if (this.processing) {
      console.log('[OfflineQueueService] Queue already processing.');
      return;
    }

    this.processing = true;

    try {
      const pending = await this.getPendingMessages();

      if (pending.length === 0) {
        console.log('[OfflineQueueService] No pending messages.');
        return;
      }

      console.log(`[OfflineQueueService] Processing ${pending.length} pending messages.`);

      for (const message of pending) {
        try {
          await sendFunction(message);
          await localDatabase.updateMessageStatus(message.id, 'sent');
          console.log('[OfflineQueueService] Message sent:', message.id);
        } catch (error) {
          console.error('[OfflineQueueService] Failed to send message:', message.id, error);
          await localDatabase.updateMessageStatus(message.id, 'error');
        }
      }

      console.log('[OfflineQueueService] Queue processing completed.');
    } catch (error) {
      console.error('[OfflineQueueService] Queue processing failed:', error);
    } finally {
      this.processing = false;
    }
  }

  /**
   * Réessayer les messages en erreur
   */
  async retryFailedMessages(
    sendFunction: (message: Message) => Promise<void>,
  ): Promise<void> {
    try {
      const messages = await localDatabase.getPendingMessages();
      const failed = messages.filter((m) => m.status === 'error');

      for (const message of failed) {
        await localDatabase.updateMessageStatus(message.id, 'pending');
      }

      await this.processQueue(sendFunction);
    } catch (error) {
      console.error('[OfflineQueueService] Failed to retry messages:', error);
    }
  }

  /**
   * Supprimer un message de la file d'attente
   */
  async removeFromQueue(messageId: string): Promise<void> {
    try {
      await localDatabase.deleteMessage(messageId);
      console.log('[OfflineQueueService] Message removed from queue:', messageId);
    } catch (error) {
      console.error('[OfflineQueueService] Failed to remove message:', error);
      throw error;
    }
  }

  /**
   * Vider toute la file d'attente
   */
  async clearQueue(): Promise<void> {
    try {
      const pending = await this.getPendingMessages();
      for (const message of pending) {
        await localDatabase.deleteMessage(message.id);
      }
      console.log('[OfflineQueueService] Queue cleared.');
    } catch (error) {
      console.error('[OfflineQueueService] Failed to clear queue:', error);
      throw error;
    }
  }

  /**
   * Obtenir le nombre de messages en attente
   */
  async getQueueSize(): Promise<number> {
    try {
      const pending = await this.getPendingMessages();
      return pending.length;
    } catch (error) {
      console.error('[OfflineQueueService] Failed to get queue size:', error);
      return 0;
    }
  }
}

export const offlineQueue = new OfflineQueueService();
