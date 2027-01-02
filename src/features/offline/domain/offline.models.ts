// Modèles stockés sur l'appareil pour le mode hors ligne (base SQLite locale).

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
