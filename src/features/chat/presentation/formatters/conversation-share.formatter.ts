import type { Turn } from '@/src/features/chat/domain/models/turn';

/** Texte partagé pour une conversation entière. */
export function formatConversationForSharing(title: string, turns: Turn[]): string {
  const body = turns
    .map((turn) =>
      [`Moi : ${turn.question}`, turn.answer && `About-us : ${turn.answer}`].filter(Boolean).join('\n\n'),
    )
    .join('\n\n');
  return `${title || 'Conversation About-us'}\n\n${body}`;
}
