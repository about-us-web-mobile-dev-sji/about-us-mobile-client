import * as SQLite from 'expo-sqlite';

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  isOffline?: boolean;
};

export type Message = {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  status?: 'pending' | 'sent' | 'error';
};

export type Citation = {
  id: string;
  messageId: string;
  documentId: string;
  pageNumber: number;
  title: string;
  snippet: string;
};

export type Document = {
  id: string;
  title: string;
  type: string;
  size: number;
  localPath?: string;
  downloadedAt?: number;
  createdAt: number;
};

class LocalDatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync('about-us.db');

      await this.db.execAsync(`
        PRAGMA journal_mode = WAL;
        
        CREATE TABLE IF NOT EXISTS conversations (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          createdAt INTEGER NOT NULL,
          updatedAt INTEGER NOT NULL,
          isOffline INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS messages (
          id TEXT PRIMARY KEY,
          conversationId TEXT NOT NULL,
          role TEXT NOT NULL,
          content TEXT NOT NULL,
          createdAt INTEGER NOT NULL,
          status TEXT DEFAULT 'sent',
          FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS citations (
          id TEXT PRIMARY KEY,
          messageId TEXT NOT NULL,
          documentId TEXT NOT NULL,
          pageNumber INTEGER NOT NULL,
          title TEXT NOT NULL,
          snippet TEXT NOT NULL,
          FOREIGN KEY (messageId) REFERENCES messages(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS documents (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          type TEXT NOT NULL,
          size INTEGER NOT NULL,
          localPath TEXT,
          downloadedAt INTEGER,
          createdAt INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversationId);
        CREATE INDEX IF NOT EXISTS idx_citations_message ON citations(messageId);
        CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
      `);

      console.log('[LocalDatabaseService] Database initialized successfully.');
    } catch (error) {
      console.error('[LocalDatabaseService] Failed to initialize database:', error);
      throw error;
    }
  }

  
  async saveConversation(conversation: Conversation): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT OR REPLACE INTO conversations (id, title, createdAt, updatedAt, isOffline) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        conversation.id,
        conversation.title,
        conversation.createdAt,
        conversation.updatedAt,
        conversation.isOffline ? 1 : 0,
      ],
    );
  }

  async getConversation(id: string): Promise<Conversation | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<Conversation>(
      'SELECT * FROM conversations WHERE id = ?',
      [id],
    );

    return result || null;
  }

  async getAllConversations(): Promise<Conversation[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Conversation>(
      'SELECT * FROM conversations ORDER BY updatedAt DESC',
    );

    return results;
  }

  async deleteConversation(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM conversations WHERE id = ?', [id]);
  }

  
  async saveMessage(message: Message): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT OR REPLACE INTO messages (id, conversationId, role, content, createdAt, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        message.id,
        message.conversationId,
        message.role,
        message.content,
        message.createdAt,
        message.status || 'sent',
      ],
    );
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Message>(
      'SELECT * FROM messages WHERE conversationId = ? ORDER BY createdAt ASC',
      [conversationId],
    );

    return results;
  }

  async getPendingMessages(): Promise<Message[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Message>(
      "SELECT * FROM messages WHERE status = 'pending' ORDER BY createdAt ASC",
    );

    return results;
  }

  async updateMessageStatus(id: string, status: 'pending' | 'sent' | 'error'): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('UPDATE messages SET status = ? WHERE id = ?', [status, id]);
  }

  async deleteMessage(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM messages WHERE id = ?', [id]);
  }

  // Citations
  async saveCitation(citation: Citation): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT OR REPLACE INTO citations (id, messageId, documentId, pageNumber, title, snippet) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        citation.id,
        citation.messageId,
        citation.documentId,
        citation.pageNumber,
        citation.title,
        citation.snippet,
      ],
    );
  }

  async getCitations(messageId: string): Promise<Citation[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Citation>(
      'SELECT * FROM citations WHERE messageId = ?',
      [messageId],
    );

    return results;
  }

  // Documents
  async saveDocument(document: Document): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT OR REPLACE INTO documents (id, title, type, size, localPath, downloadedAt, createdAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        document.id,
        document.title,
        document.type,
        document.size,
        document.localPath || null,
        document.downloadedAt || null,
        document.createdAt,
      ],
    );
  }

  async getDocument(id: string): Promise<Document | null> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<Document>(
      'SELECT * FROM documents WHERE id = ?',
      [id],
    );

    return result || null;
  }

  async getAllDocuments(): Promise<Document[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Document>(
      'SELECT * FROM documents ORDER BY createdAt DESC',
    );

    return results;
  }

  async getOfflineDocuments(): Promise<Document[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Document>(
      'SELECT * FROM documents WHERE localPath IS NOT NULL',
    );

    return results;
  }

  async getTotalOfflineSize(): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync<{ total: number }>(
      'SELECT SUM(size) as total FROM documents WHERE localPath IS NOT NULL',
    );

    return result?.total || 0;
  }

  async deleteDocument(id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync('DELETE FROM documents WHERE id = ?', [id]);
  }

  // Recherche locale
  async searchMessages(query: string): Promise<Message[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Message>(
      `SELECT * FROM messages 
       WHERE content LIKE ? 
       ORDER BY createdAt DESC 
       LIMIT 50`,
      [`%${query}%`],
    );

    return results;
  }

  async searchDocuments(query: string): Promise<Document[]> {
    if (!this.db) throw new Error('Database not initialized');

    const results = await this.db.getAllAsync<Document>(
      `SELECT * FROM documents 
       WHERE title LIKE ? 
       ORDER BY createdAt DESC 
       LIMIT 50`,
      [`%${query}%`],
    );

    return results;
  }

  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execAsync(`
      DELETE FROM citations;
      DELETE FROM messages;
      DELETE FROM conversations;
      DELETE FROM documents;
    `);
  }
}

export const localDatabase = new LocalDatabaseService();
