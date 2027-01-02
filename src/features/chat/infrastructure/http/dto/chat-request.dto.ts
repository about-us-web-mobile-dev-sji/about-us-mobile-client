/** Corps de POST /chat. */
export type ChatRequestDto = {
  messages: { role: 'user' | 'model'; content: string }[];
  resourceIds?: string[];
  resourceName?: string;
  conversationId?: string;
  generateTitle?: true;
  replaceFromMessageId?: string;
};
