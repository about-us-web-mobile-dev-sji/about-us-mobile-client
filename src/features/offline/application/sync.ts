import { offlineQueue } from '@/src/features/offline/infrastructure/offline-queue';
import { localDatabase } from '@/src/features/offline/infrastructure/local-database';
import type { Conversation, Document, Message } from '@/src/features/offline/domain/offline.models';

export type SyncStatus = 'idle' | 'syncing' | 'error';

export type SyncResult = {
  success: boolean;
  messagesSent: number;
  conversationsSynced: number;
  documentsSynced: number;
  errors: string[];
};

class SyncService {
  private status: SyncStatus = 'idle';
  private lastSyncTime: number = 0;
  private syncInProgress = false;

  /**
   * Synchroniser toutes les données en attente
   */
  async sync(options: {
    sendMessage: (message: Message) => Promise<void>;
    syncConversations?: (conversations: Conversation[]) => Promise<void>;
    syncDocuments?: (documents: Document[]) => Promise<void>;
  }): Promise<SyncResult> {
    if (this.syncInProgress) {
      console.log('[SyncService] Sync already in progress.');
      return {
        success: false,
        messagesSent: 0,
        conversationsSynced: 0,
        documentsSynced: 0,
        errors: ['Sync already in progress'],
      };
    }

    this.syncInProgress = true;
    this.status = 'syncing';

    const result: SyncResult = {
      success: true,
      messagesSent: 0,
      conversationsSynced: 0,
      documentsSynced: 0,
      errors: [],
    };

    try {
      console.log('[SyncService] Starting sync...');

      // 1. Synchroniser les messages en attente
      await this.syncMessages(options.sendMessage, result);

      // 2. Synchroniser les conversations si la fonction est fournie
      if (options.syncConversations) {
        await this.syncConversationsData(options.syncConversations, result);
      }

      // 3. Synchroniser les documents si la fonction est fournie
      if (options.syncDocuments) {
        await this.syncDocumentsData(options.syncDocuments, result);
      }

      this.lastSyncTime = Date.now();
      this.status = 'idle';

      console.log('[SyncService] Sync completed:', result);
    } catch (error) {
      console.error('[SyncService] Sync failed:', error);
      this.status = 'error';
      result.success = false;
      result.errors.push(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      this.syncInProgress = false;
    }

    return result;
  }

  /**
   * Synchroniser les messages en attente
   */
  private async syncMessages(
    sendMessage: (message: Message) => Promise<void>,
    result: SyncResult,
  ): Promise<void> {
    try {
      const pending = await offlineQueue.getPendingMessages();

      if (pending.length === 0) {
        console.log('[SyncService] No pending messages to sync.');
        return;
      }

      console.log(`[SyncService] Syncing ${pending.length} pending messages...`);

      for (const message of pending) {
        try {
          await sendMessage(message);
          await localDatabase.updateMessageStatus(message.id, 'sent');
          result.messagesSent++;
        } catch (error) {
          console.error('[SyncService] Failed to send message:', message.id, error);
          await localDatabase.updateMessageStatus(message.id, 'error');
          result.errors.push(`Failed to send message ${message.id}`);
        }
      }
    } catch (error) {
      console.error('[SyncService] Failed to sync messages:', error);
      result.errors.push('Failed to sync messages');
    }
  }

  /**
   * Synchroniser les conversations
   */
  private async syncConversationsData(
    syncConversations: (conversations: Conversation[]) => Promise<void>,
    result: SyncResult,
  ): Promise<void> {
    try {
      const conversations = await localDatabase.getAllConversations();
      
      if (conversations.length === 0) {
        console.log('[SyncService] No conversations to sync.');
        return;
      }

      console.log(`[SyncService] Syncing ${conversations.length} conversations...`);
      await syncConversations(conversations);
      result.conversationsSynced = conversations.length;
    } catch (error) {
      console.error('[SyncService] Failed to sync conversations:', error);
      result.errors.push('Failed to sync conversations');
    }
  }

  /**
   * Synchroniser les documents
   */
  private async syncDocumentsData(
    syncDocuments: (documents: Document[]) => Promise<void>,
    result: SyncResult,
  ): Promise<void> {
    try {
      const documents = await localDatabase.getAllDocuments();
      
      if (documents.length === 0) {
        console.log('[SyncService] No documents to sync.');
        return;
      }

      console.log(`[SyncService] Syncing ${documents.length} documents...`);
      await syncDocuments(documents);
      result.documentsSynced = documents.length;
    } catch (error) {
      console.error('[SyncService] Failed to sync documents:', error);
      result.errors.push('Failed to sync documents');
    }
  }

  /**
   * Obtenir le statut de la synchronisation
   */
  getStatus(): SyncStatus {
    return this.status;
  }

  /**
   * Obtenir l'heure de la dernière synchronisation
   */
  getLastSyncTime(): number {
    return this.lastSyncTime;
  }

  /**
   * Vérifier si une synchronisation est nécessaire
   */
  async needsSync(): Promise<boolean> {
    try {
      const pending = await offlineQueue.getPendingMessages();
      return pending.length > 0;
    } catch (error) {
      console.error('[SyncService] Failed to check if sync is needed:', error);
      return false;
    }
  }

  /**
   * Obtenir le nombre d'éléments en attente
   */
  async getPendingCount(): Promise<number> {
    try {
      const pending = await offlineQueue.getPendingMessages();
      return pending.length;
    } catch (error) {
      console.error('[SyncService] Failed to get pending count:', error);
      return 0;
    }
  }

  /**
   * Forcer une synchronisation immédiate
   */
  async forceSync(options: {
    sendMessage: (message: Message) => Promise<void>;
    syncConversations?: (conversations: Conversation[]) => Promise<void>;
    syncDocuments?: (documents: Document[]) => Promise<void>;
  }): Promise<SyncResult> {
    console.log('[SyncService] Forcing sync...');
    return this.sync(options);
  }

  /**
   * Réinitialiser le statut de synchronisation
   */
  reset(): void {
    this.status = 'idle';
    this.syncInProgress = false;
  }

  /**
   * Synchronisation automatique au retour de la connexion
   */
  async autoSync(
    isOnline: boolean,
    options: {
      sendMessage: (message: Message) => Promise<void>;
      syncConversations?: (conversations: Conversation[]) => Promise<void>;
      syncDocuments?: (documents: Document[]) => Promise<void>;
    },
  ): Promise<void> {
    if (!isOnline || this.syncInProgress) {
      return;
    }

    const needsSync = await this.needsSync();
    if (needsSync) {
      console.log('[SyncService] Auto-syncing due to network connection...');
      await this.sync(options);
    }
  }

  /**
   * Obtenir un résumé de la synchronisation
   */
  async getSyncSummary(): Promise<{
    pendingMessages: number;
    lastSyncTime: number;
    status: SyncStatus;
  }> {
    const pendingMessages = await this.getPendingCount();

    return {
      pendingMessages,
      lastSyncTime: this.lastSyncTime,
      status: this.status,
    };
  }
}

export const syncService = new SyncService();
