import * as FileSystem from 'expo-file-system/legacy';
import { localDatabase } from '@/src/features/offline/infrastructure/local-database';
import type { Document } from '@/src/features/offline/domain/models/offline.models';

class OfflineDocumentService {
  private documentDirectory = `${FileSystem.documentDirectory}offline-documents/`;

  async initialize(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.documentDirectory);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.documentDirectory, { intermediates: true });
        console.log('[OfflineDocumentService] Document directory created.');
      }
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to initialize:', error);
      throw error;
    }
  }

  /**
   * Télécharger et sauvegarder un document pour usage hors ligne
   */
  async downloadDocument(
    documentId: string,
    remoteUrl: string,
    title: string,
    type: string,
  ): Promise<string> {
    try {
      await this.initialize();

      const fileExtension = type.split('/').pop() || 'pdf';
      const localPath = `${this.documentDirectory}${documentId}.${fileExtension}`;

      // Télécharger le fichier
      const downloadResult = await FileSystem.downloadAsync(remoteUrl, localPath);

      if (downloadResult.status !== 200) {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }

      // Obtenir la taille du fichier
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      const size = fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;

      // Sauvegarder dans la base de données
      await localDatabase.saveDocument({
        id: documentId,
        title,
        type,
        size,
        localPath,
        downloadedAt: Date.now(),
        createdAt: Date.now(),
      });

      console.log('[OfflineDocumentService] Document downloaded:', documentId);
      return localPath;
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to download document:', error);
      throw error;
    }
  }

  /**
   * Obtenir le chemin local d'un document
   */
  async getDocumentPath(documentId: string): Promise<string | null> {
    try {
      const document = await localDatabase.getDocument(documentId);
      return document?.localPath || null;
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to get document path:', error);
      return null;
    }
  }

  /**
   * Vérifier si un document est disponible hors ligne
   */
  async isDocumentAvailable(documentId: string): Promise<boolean> {
    try {
      const document = await localDatabase.getDocument(documentId);
      if (!document?.localPath) return false;

      const fileInfo = await FileSystem.getInfoAsync(document.localPath);
      return fileInfo.exists;
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to check document availability:', error);
      return false;
    }
  }

  /**
   * Supprimer un document du stockage local
   */
  async deleteDocument(documentId: string): Promise<void> {
    try {
      const document = await localDatabase.getDocument(documentId);
      if (document?.localPath) {
        const fileInfo = await FileSystem.getInfoAsync(document.localPath);
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(document.localPath);
        }
      }

      await localDatabase.deleteDocument(documentId);
      console.log('[OfflineDocumentService] Document deleted:', documentId);
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to delete document:', error);
      throw error;
    }
  }

  /**
   * Obtenir tous les documents hors ligne
   */
  async getOfflineDocuments(): Promise<Document[]> {
    try {
      return await localDatabase.getOfflineDocuments();
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to get offline documents:', error);
      return [];
    }
  }

  /**
   * Obtenir la taille totale des documents hors ligne
   */
  async getTotalSize(): Promise<number> {
    try {
      return await localDatabase.getTotalOfflineSize();
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to get total size:', error);
      return 0;
    }
  }

  /**
   * Obtenir la taille totale en format lisible
   */
  async getFormattedTotalSize(): Promise<string> {
    try {
      const bytes = await this.getTotalSize();
      return this.formatBytes(bytes);
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to format total size:', error);
      return '0 B';
    }
  }

  /**
   * Formater les bytes en format lisible
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  /**
   * Nettoyer les documents plus anciens que X jours
   */
  async cleanOldDocuments(daysOld: number = 30): Promise<number> {
    try {
      const documents = await this.getOfflineDocuments();
      const threshold = Date.now() - daysOld * 24 * 60 * 60 * 1000;
      let cleaned = 0;

      for (const doc of documents) {
        if (doc.downloadedAt && doc.downloadedAt < threshold) {
          await this.deleteDocument(doc.id);
          cleaned++;
        }
      }

      console.log(`[OfflineDocumentService] Cleaned ${cleaned} old documents.`);
      return cleaned;
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to clean old documents:', error);
      return 0;
    }
  }

  /**
   * Vider tout le stockage hors ligne
   */
  async clearAll(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.documentDirectory);
      if (dirInfo.exists) {
        await FileSystem.deleteAsync(this.documentDirectory, { idempotent: true });
        await FileSystem.makeDirectoryAsync(this.documentDirectory, { intermediates: true });
      }

      const documents = await localDatabase.getOfflineDocuments();
      for (const doc of documents) {
        await localDatabase.deleteDocument(doc.id);
      }

      console.log('[OfflineDocumentService] All documents cleared.');
    } catch (error) {
      console.error('[OfflineDocumentService] Failed to clear all documents:', error);
      throw error;
    }
  }
}

export const offlineDocument = new OfflineDocumentService();
