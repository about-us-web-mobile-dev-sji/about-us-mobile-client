// Modèles du chat, indépendants de l'API et de React.

export type ChatReference = {
  resourceId: string;
  espaceId: string;
  version: number;
  page: number;
  text: string;
  nom?: string;
};

export type ChatTurn = {
  role: 'user' | 'model';
  content: string;
};

export type SavedChatMessage = {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  resourceId?: string;
  resourceName?: string;
  sources?: ChatReference[];
};

export type ChatConversationSummary = {
  id: string;
  title: string;
  updatedAt: string;
  pinnedAt?: string | null;
};

export type ChatConversation = ChatConversationSummary & {
  createdAt: string;
  messages: SavedChatMessage[];
};

export type ChatAnswer = {
  message: { role: 'model'; content: string };
  references?: ChatReference[];
  title?: string;
  conversationId: string;
  userMessageId: string;
  modelMessageId: string;
};

export type SendChatOptions = {
  resourceId?: string;
  resourceName?: string;
  conversationId?: string;
  signal?: AbortSignal;
  generateTitle?: boolean;
  replaceFromMessageId?: string;
};

/** Source citée sous une réponse, telle que l'affichent les écrans. */
export type Source = {
  id: string;
  resourceId?: string;
  name: string;
  version: string;
  page: number;
  excerpt: string;
};

export type TurnPhase = 'searching' | 'done' | 'stopped' | 'error';

/** Une question et sa réponse dans l'écran de conversation. */
export type ConversationTurn = {
  id: string;
  userMessageId?: string;
  modelMessageId?: string;
  replaceFromMessageId?: string;
  question: string;
  questionCreatedAt: string;
  answer: string;
  answerCreatedAt?: string;
  sources: Source[];
  phase: TurnPhase;
  resourceId?: string;
  resourceName?: string;
  error?: string;
};
