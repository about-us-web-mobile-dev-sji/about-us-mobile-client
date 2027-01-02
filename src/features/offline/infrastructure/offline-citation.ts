import { offlineDocument } from '@/src/features/offline/infrastructure/offline-document';
import { localDatabase } from '@/src/features/offline/infrastructure/local-database';
import type { Citation } from '@/src/features/offline/domain/models/offline.models';

export type CitationWithDocument = Citation & {
  localPath?: string;
  isAvailable: boolean;
};

class OfflineCitationService {
  /**
   * Obtenir les citations d'un message avec leurs documents locaux
   */
  async getCitationsWithDocuments(messageId: string): Promise<CitationWithDocument[]> {
    try {
      const citations = await localDatabase.getCitations(messageId);
      const result: CitationWithDocument[] = [];

      for (const citation of citations) {
        const localPath = await offlineDocument.getDocumentPath(citation.documentId);
        const isAvailable = await offlineDocument.isDocumentAvailable(citation.documentId);

        result.push({
          ...citation,
          localPath: localPath || undefined,
          isAvailable,
        });
      }

      return result;
    } catch (error) {
      console.error('[OfflineCitationService] Failed to get citations with documents:', error);
      return [];
    }
  }

  /**
   * Ouvrir une citation à la page spécifique
   */
  async openCitation(citation: Citation): Promise<{
    localPath: string | null;
    pageNumber: number;
    isAvailable: boolean;
  }> {
    try {
      const localPath = await offlineDocument.getDocumentPath(citation.documentId);
      const isAvailable = await offlineDocument.isDocumentAvailable(citation.documentId);

      return {
        localPath,
        pageNumber: citation.pageNumber,
        isAvailable,
      };
    } catch (error) {
      console.error('[OfflineCitationService] Failed to open citation:', error);
      return {
        localPath: null,
        pageNumber: citation.pageNumber,
        isAvailable: false,
      };
    }
  }

  /**
   * Vérifier si toutes les citations d'un message sont disponibles hors ligne
   */
  async areAllCitationsAvailable(messageId: string): Promise<boolean> {
    try {
      const citations = await localDatabase.getCitations(messageId);
      
      if (citations.length === 0) return true;

      for (const citation of citations) {
        const isAvailable = await offlineDocument.isDocumentAvailable(citation.documentId);
        if (!isAvailable) return false;
      }

      return true;
    } catch (error) {
      console.error('[OfflineCitationService] Failed to check citations availability:', error);
      return false;
    }
  }

  /**
   * Télécharger tous les documents d'un message pour usage hors ligne
   */
  async downloadCitationDocuments(
    messageId: string,
    getDocumentUrl: (documentId: string) => Promise<{
      url: string;
      title: string;
      type: string;
    }>,
  ): Promise<number> {
    try {
      const citations = await localDatabase.getCitations(messageId);
      let downloaded = 0;

      for (const citation of citations) {
        const isAvailable = await offlineDocument.isDocumentAvailable(citation.documentId);
        
        if (!isAvailable) {
          try {
            const docInfo = await getDocumentUrl(citation.documentId);
            await offlineDocument.downloadDocument(
              citation.documentId,
              docInfo.url,
              docInfo.title,
              docInfo.type,
            );
            downloaded++;
          } catch (error) {
            console.error(
              `[OfflineCitationService] Failed to download document ${citation.documentId}:`,
              error,
            );
          }
        }
      }

      console.log(`[OfflineCitationService] Downloaded ${downloaded} citation documents.`);
      return downloaded;
    } catch (error) {
      console.error('[OfflineCitationService] Failed to download citation documents:', error);
      return 0;
    }
  }

  /**
   * Obtenir les citations groupées par document
   */
  async getCitationsGroupedByDocument(messageId: string): Promise<
    Map<string, CitationWithDocument[]>
  > {
    try {
      const citations = await this.getCitationsWithDocuments(messageId);
      const grouped = new Map<string, CitationWithDocument[]>();

      for (const citation of citations) {
        const existing = grouped.get(citation.documentId) || [];
        existing.push(citation);
        grouped.set(citation.documentId, existing);
      }

      return grouped;
    } catch (error) {
      console.error('[OfflineCitationService] Failed to group citations:', error);
      return new Map();
    }
  }

  /**
   * Rechercher dans les citations locales
   */
  async searchCitations(query: string): Promise<Citation[]> {
    try {
      // Note: Cette fonctionnalité nécessiterait une recherche full-text dans SQLite
      // Pour l'instant, on peut rechercher dans les snippets et titres
      const allCitations: Citation[] = [];
      const conversations = await localDatabase.getAllConversations();

      for (const conv of conversations) {
        const messages = await localDatabase.getMessages(conv.id);
        for (const msg of messages) {
          const citations = await localDatabase.getCitations(msg.id);
          allCitations.push(...citations);
        }
      }

      const lowerQuery = query.toLowerCase();
      return allCitations.filter(
        (citation) =>
          citation.title.toLowerCase().includes(lowerQuery) ||
          citation.snippet.toLowerCase().includes(lowerQuery),
      );
    } catch (error) {
      console.error('[OfflineCitationService] Failed to search citations:', error);
      return [];
    }
  }

  /**
   * Obtenir les statistiques des citations
   */
  async getCitationStats(): Promise<{
    total: number;
    available: number;
    unavailable: number;
  }> {
    try {
      const allCitations: Citation[] = [];
      const conversations = await localDatabase.getAllConversations();

      for (const conv of conversations) {
        const messages = await localDatabase.getMessages(conv.id);
        for (const msg of messages) {
          const citations = await localDatabase.getCitations(msg.id);
          allCitations.push(...citations);
        }
      }

      let available = 0;
      for (const citation of allCitations) {
        const isAvailable = await offlineDocument.isDocumentAvailable(citation.documentId);
        if (isAvailable) available++;
      }

      return {
        total: allCitations.length,
        available,
        unavailable: allCitations.length - available,
      };
    } catch (error) {
      console.error('[OfflineCitationService] Failed to get citation stats:', error);
      return { total: 0, available: 0, unavailable: 0 };
    }
  }
}

export const offlineCitation = new OfflineCitationService();
