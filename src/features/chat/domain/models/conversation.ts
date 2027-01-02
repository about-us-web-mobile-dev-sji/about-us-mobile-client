import type { Turn } from '@/src/features/chat/domain/models/turn';

export type ConversationSummary = {
  id: string;
  title: string;
  updatedAt: string;
  isPinned: boolean;
};

export type Conversation = ConversationSummary & { turns: Turn[] };

/** Épinglées d'abord, puis les plus récentes. */
export function sortConversations(items: ConversationSummary[]): ConversationSummary[] {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return (b.updatedAt || '').localeCompare(a.updatedAt || '');
  });
}
