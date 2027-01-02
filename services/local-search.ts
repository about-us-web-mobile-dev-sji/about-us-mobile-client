import { localDatabase } from '@/src/core/storage/database';
import type { Message, Document, Conversation } from '@/src/core/storage/database';

export type SearchResult = {
  type: 'message' | 'document' | 'conversation';
  id: string;
  title: string;
  snippet: string;
  relevance: number;
  createdAt: number;
};

export type SearchFilters = {
  type?: 'message' | 'document' | 'conversation' | 'all';
  dateFrom?: number;
  dateTo?: number;
  conversationId?: string;
};

class LocalSearchService {
  /**
   * Recherche globale dans tout le contenu local
   */
  async search(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    if (!query.trim()) return [];

    const results: SearchResult[] = [];
    const type = filters?.type || 'all';

    try {
      if (type === 'all' || type === 'message') {
        const messages = await this.searchMessages(query, filters);
        results.push(...messages);
      }

      if (type === 'all' || type === 'document') {
        const documents = await this.searchDocuments(query, filters);
        results.push(...documents);
      }

      if (type === 'all' || type === 'conversation') {
        const conversations = await this.searchConversations(query, filters);
        results.push(...conversations);
      }

      // Trier par pertinence puis par date
      return results.sort((a, b) => {
        if (a.relevance !== b.relevance) {
          return b.relevance - a.relevance;
        }
        return b.createdAt - a.createdAt;
      });
    } catch (error) {
      console.error('[LocalSearchService] Search failed:', error);
      return [];
    }
  }

  /**
   * Rechercher dans les messages
   */
  private async searchMessages(
    query: string,
    filters?: SearchFilters,
  ): Promise<SearchResult[]> {
    try {
      const messages = await localDatabase.searchMessages(query);
      const results: SearchResult[] = [];

      for (const message of messages) {
        // Appliquer les filtres
        if (filters?.conversationId && message.conversationId !== filters.conversationId) {
          continue;
        }
        if (filters?.dateFrom && message.createdAt < filters.dateFrom) {
          continue;
        }
        if (filters?.dateTo && message.createdAt > filters.dateTo) {
          continue;
        }

        const relevance = this.calculateRelevance(query, message.content);
        const snippet = this.extractSnippet(message.content, query);

        results.push({
          type: 'message',
          id: message.id,
          title: `Message dans conversation ${message.conversationId}`,
          snippet,
          relevance,
          createdAt: message.createdAt,
        });
      }

      return results;
    } catch (error) {
      console.error('[LocalSearchService] Message search failed:', error);
      return [];
    }
  }

  /**
   * Rechercher dans les documents
   */
  private async searchDocuments(
    query: string,
    filters?: SearchFilters,
  ): Promise<SearchResult[]> {
    try {
      const documents = await localDatabase.searchDocuments(query);
      const results: SearchResult[] = [];

      for (const document of documents) {
        // Appliquer les filtres
        if (filters?.dateFrom && document.createdAt < filters.dateFrom) {
          continue;
        }
        if (filters?.dateTo && document.createdAt > filters.dateTo) {
          continue;
        }

        const relevance = this.calculateRelevance(query, document.title);
        const snippet = `Type: ${document.type} - Taille: ${this.formatBytes(document.size)}`;

        results.push({
          type: 'document',
          id: document.id,
          title: document.title,
          snippet,
          relevance,
          createdAt: document.createdAt,
        });
      }

      return results;
    } catch (error) {
      console.error('[LocalSearchService] Document search failed:', error);
      return [];
    }
  }

  /**
   * Rechercher dans les conversations
   */
  private async searchConversations(
    query: string,
    filters?: SearchFilters,
  ): Promise<SearchResult[]> {
    try {
      const conversations = await localDatabase.getAllConversations();
      const results: SearchResult[] = [];

      for (const conversation of conversations) {
        // Appliquer les filtres
        if (filters?.dateFrom && conversation.createdAt < filters.dateFrom) {
          continue;
        }
        if (filters?.dateTo && conversation.createdAt > filters.dateTo) {
          continue;
        }

        if (conversation.title.toLowerCase().includes(query.toLowerCase())) {
          const relevance = this.calculateRelevance(query, conversation.title);
          const messages = await localDatabase.getMessages(conversation.id);
          const snippet = `${messages.length} message${messages.length > 1 ? 's' : ''}`;

          results.push({
            type: 'conversation',
            id: conversation.id,
            title: conversation.title,
            snippet,
            relevance,
            createdAt: conversation.createdAt,
          });
        }
      }

      return results;
    } catch (error) {
      console.error('[LocalSearchService] Conversation search failed:', error);
      return [];
    }
  }

  /**
   * Calculer la pertinence d'un résultat
   */
  private calculateRelevance(query: string, content: string): number {
    const lowerQuery = query.toLowerCase();
    const lowerContent = content.toLowerCase();

    // Correspondance exacte
    if (lowerContent === lowerQuery) return 100;

    // Commence par la requête
    if (lowerContent.startsWith(lowerQuery)) return 90;

    // Contient le mot exact
    const words = lowerQuery.split(/\s+/);
    let exactMatches = 0;
    let partialMatches = 0;

    for (const word of words) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(content)) {
        exactMatches++;
      } else if (lowerContent.includes(word)) {
        partialMatches++;
      }
    }

    const totalWords = words.length;
    const exactRatio = exactMatches / totalWords;
    const partialRatio = partialMatches / totalWords;

    return Math.floor(exactRatio * 80 + partialRatio * 20);
  }

  /**
   * Extraire un extrait de texte autour de la requête
   */
  private extractSnippet(content: string, query: string, maxLength: number = 150): string {
    const lowerContent = content.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerContent.indexOf(lowerQuery);

    if (index === -1) {
      return content.substring(0, maxLength) + (content.length > maxLength ? '...' : '');
    }

    const start = Math.max(0, index - 50);
    const end = Math.min(content.length, index + query.length + 100);
    let snippet = content.substring(start, end);

    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';

    return snippet;
  }

  /**
   * Formater la taille en bytes
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  /**
   * Obtenir les suggestions de recherche basées sur l'historique
   */
  async getSearchSuggestions(partialQuery: string, limit: number = 5): Promise<string[]> {
    if (!partialQuery.trim()) return [];

    try {
      // Rechercher dans les conversations récentes
      const conversations = await localDatabase.getAllConversations();
      const suggestions = new Set<string>();

      for (const conv of conversations) {
        if (conv.title.toLowerCase().includes(partialQuery.toLowerCase())) {
          suggestions.add(conv.title);
          if (suggestions.size >= limit) break;
        }
      }

      return Array.from(suggestions).slice(0, limit);
    } catch (error) {
      console.error('[LocalSearchService] Failed to get suggestions:', error);
      return [];
    }
  }

  /**
   * Recherche avancée avec opérateurs
   */
  async advancedSearch(queryString: string): Promise<SearchResult[]> {
    // Format: "terme1 +terme_requis -terme_exclu type:message date:2024-01-01"
    const filters: SearchFilters = {};
    let query = queryString;

    // Extraire les filtres
    const typeMatch = query.match(/type:(\w+)/);
    if (typeMatch) {
      filters.type = typeMatch[1] as SearchFilters['type'];
      query = query.replace(typeMatch[0], '').trim();
    }

    const dateMatch = query.match(/date:(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) {
      const date = new Date(dateMatch[1]).getTime();
      filters.dateFrom = date;
      filters.dateTo = date + 24 * 60 * 60 * 1000;
      query = query.replace(dateMatch[0], '').trim();
    }

    // Effectuer la recherche
    return this.search(query, filters);
  }
}

export const localSearch = new LocalSearchService();
