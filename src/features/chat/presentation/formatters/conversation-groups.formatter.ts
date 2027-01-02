import type { ConversationSummary } from '@/src/features/chat/domain/models/conversation';

export type ConversationGroup = { title: string; items: ConversationSummary[] };

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function groupTitle(updatedAt: string, today: number): string {
  const time = new Date(updatedAt).getTime();
  if (Number.isNaN(time) || time >= today) return 'Aujourd’hui';
  if (time >= today - DAY_MS) return 'Hier';
  if (time >= today - 7 * DAY_MS) return '7 derniers jours';
  return 'Plus ancien';
}

/**
 * Historique du menu latéral : épinglées d'abord, puis par période
 * (aujourd'hui, hier, 7 derniers jours, plus ancien), filtré par la recherche.
 */
export function groupConversations(items: ConversationSummary[], query: string, now = new Date()): ConversationGroup[] {
  const search = query.trim().toLowerCase();
  const visible = search ? items.filter((item) => item.title.toLowerCase().includes(search)) : items;
  const today = startOfDay(now);
  const groups: ConversationGroup[] = [];
  const pinned = visible.filter((item) => item.isPinned);
  if (pinned.length) groups.push({ title: 'Épinglées', items: pinned });
  for (const item of visible.filter((conversation) => !conversation.isPinned)) {
    const title = groupTitle(item.updatedAt, today);
    const group = groups.find((candidate) => candidate.title === title);
    if (group) group.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return groups;
}
