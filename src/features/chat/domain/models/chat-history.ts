import type { Turn } from '@/src/features/chat/domain/models/turn';

export type HistoryMessage = { role: 'user' | 'assistant'; content: string };

const PREVIOUS_TURNS_SENT = 9;

/**
 * Messages envoyés à l'assistant pour la dernière question. Une conversation déjà
 * enregistrée n'envoie que la question (le serveur a l'historique) ; une nouvelle
 * envoie aussi les 9 échanges précédents.
 */
export function buildHistory(turns: Turn[], current: Turn, isSavedConversation: boolean): HistoryMessage[] {
  const question: HistoryMessage = { role: 'user', content: current.question };
  if (isSavedConversation) return [question];
  return turns
    .slice(0, -1)
    .slice(-PREVIOUS_TURNS_SENT)
    .flatMap((turn): HistoryMessage[] =>
      turn.answer
        ? [
            { role: 'user', content: turn.question },
            { role: 'assistant', content: turn.answer },
          ]
        : [{ role: 'user', content: turn.question }],
    )
    .concat(question);
}
