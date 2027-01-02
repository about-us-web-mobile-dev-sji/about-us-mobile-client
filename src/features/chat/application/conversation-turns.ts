import type {
  ChatReference,
  ChatTurn,
  ConversationTurn,
  SavedChatMessage,
  Source,
} from '@/src/features/chat/domain/chat.models';

export function createTurn(
  question: string,
  resourceId?: string,
  resourceName?: string,
): ConversationTurn {
  const now = new Date().toISOString();
  return {
    id: `${Date.now()}-${Math.random()}`,
    question,
    questionCreatedAt: now,
    answer: '',
    sources: [],
    phase: 'searching',
    resourceId,
    resourceName,
  };
}

export function referencesToSources(references: ChatReference[] = []): Source[] {
  return references.map((reference) => ({
    id: `${reference.resourceId}-${reference.version}-${reference.page}`,
    resourceId: reference.resourceId,
    name: reference.nom ?? 'Document',
    version: `v${reference.version}`,
    page: reference.page,
    excerpt: reference.text,
  }));
}

/** Reconstruit les tours question/réponse d'une conversation enregistrée. */
export function restoreTurns(messages: SavedChatMessage[]): ConversationTurn[] {
  const turns: ConversationTurn[] = [];
  for (const message of messages) {
    if (message.role === 'user') {
      turns.push({
        id: message.id,
        userMessageId: message.id,
        question: message.content,
        questionCreatedAt: message.createdAt,
        answer: '',
        sources: [],
        phase: 'done',
        resourceId: message.resourceId,
        resourceName: message.resourceName,
      });
      continue;
    }

    const turn = turns[turns.length - 1];
    if (!turn) continue;
    turn.modelMessageId = message.id;
    turn.answer = message.content;
    turn.answerCreatedAt = message.createdAt;
    turn.sources = referencesToSources(message.sources);
  }
  return turns;
}

/**
 * Messages envoyés au serveur pour le dernier tour. Une conversation déjà
 * enregistrée n'envoie que la question ; une nouvelle envoie les 9 tours précédents.
 */
export function buildChatMessages(
  turns: ConversationTurn[],
  activeTurn: ConversationTurn,
  hasConversation: boolean,
): ChatTurn[] {
  if (hasConversation) return [{ role: 'user', content: activeTurn.question }];
  return turns
    .slice(0, -1)
    .slice(-9)
    .flatMap((turn) =>
      turn.answer
        ? [
            { role: 'user' as const, content: turn.question },
            { role: 'model' as const, content: turn.answer },
          ]
        : [{ role: 'user' as const, content: turn.question }],
    )
    .concat({ role: 'user', content: activeTurn.question });
}

/** Texte partagé pour une conversation entière. */
export function conversationShareText(title: string, turns: ConversationTurn[]) {
  const body = turns
    .map((turn) =>
      [`Moi : ${turn.question}`, turn.answer && `About-us : ${turn.answer}`]
        .filter(Boolean)
        .join('\n\n'),
    )
    .join('\n\n');
  return `${title || 'Conversation About-us'}\n\n${body}`;
}

/** Épinglées d'abord, puis les plus récentes. */
export function sortConversations<T extends { pinnedAt?: string | null; updatedAt: string }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const ap = a.pinnedAt ? 1 : 0;
    const bp = b.pinnedAt ? 1 : 0;
    if (ap !== bp) return bp - ap;
    return (b.updatedAt || '').localeCompare(a.updatedAt || '');
  });
}
