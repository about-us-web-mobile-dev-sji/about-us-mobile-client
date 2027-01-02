import type { Answer } from '@/src/features/chat/domain/models/answer';
import type { Source } from '@/src/features/chat/domain/models/source';

export type TurnStatus = 'pending' | 'answered' | 'stopped' | 'failed';

/** Document joint à une question. */
export type Attachment = { documentId: string; documentName: string };

/** Une question et sa réponse. */
export type Turn = {
  id: string;
  question: string;
  askedAt: string;
  answer: string;
  answeredAt?: string;
  sources: Source[];
  status: TurnStatus;
  error?: string;
  attachment?: Attachment;
  /** Identifiants enregistrés par le serveur, connus une fois la réponse reçue. */
  questionMessageId?: string;
  answerMessageId?: string;
  /** Message serveur remplacé quand la question est réécrite ou la réponse régénérée. */
  replacesMessageId?: string;
};

function now() {
  return new Date().toISOString();
}

/** Nouvelle question, en attente de réponse. */
export function startTurn(question: string, attachment?: Attachment): Turn {
  return {
    id: `${Date.now()}-${Math.random()}`,
    question,
    askedAt: now(),
    answer: '',
    sources: [],
    status: 'pending',
    attachment,
  };
}

export function completeTurn(turn: Turn, answer: Answer): Turn {
  return {
    ...turn,
    questionMessageId: answer.questionMessageId,
    answerMessageId: answer.answerMessageId,
    replacesMessageId: undefined,
    answer: answer.text,
    answeredAt: now(),
    sources: answer.sources,
    status: 'answered',
  };
}

export function failTurn(turn: Turn, error: string): Turn {
  return { ...turn, status: 'failed', error };
}

export function stopTurn(turn: Turn): Turn {
  return { ...turn, status: 'stopped' };
}

/** Relance la même question après un échec. */
export function retryTurn(turn: Turn): Turn {
  return { ...turn, status: 'pending', error: undefined };
}

/** Nouvelle réponse à la même question ; impossible tant que le serveur n'a pas enregistré la question. */
export function regenerateTurn(turn: Turn): Turn | null {
  if (!turn.questionMessageId) return null;
  return {
    ...turn,
    replacesMessageId: turn.questionMessageId,
    answer: '',
    answeredAt: undefined,
    sources: [],
    status: 'pending',
    error: undefined,
  };
}

/** Question modifiée : elle remplace l'ancienne et sa réponse. */
export function rewriteTurn(turn: Turn, question: string): Turn {
  return {
    ...turn,
    question,
    askedAt: now(),
    replacesMessageId: turn.questionMessageId,
    answer: '',
    answeredAt: undefined,
    sources: [],
    status: 'pending',
    error: undefined,
  };
}

/**
 * Une question se modifie si elle n'attend pas de réponse et qu'elle est enregistrée
 * par le serveur, ou que c'est la dernière et qu'elle a échoué.
 */
export function canEditTurn(turn: Turn, isLastTurn: boolean): boolean {
  if (turn.status === 'pending') return false;
  return Boolean(turn.questionMessageId) || (turn.status === 'failed' && isLastTurn);
}

/** Remplace un tour et supprime ceux qui le suivent (réécriture, régénération). */
export function replaceTurnAndDropFollowing(turns: Turn[], turnId: string, next: Turn): Turn[] {
  const index = turns.findIndex((turn) => turn.id === turnId);
  if (index === -1) return turns;
  return [...turns.slice(0, index), next];
}

export function updateTurn(turns: Turn[], turnId: string, update: (turn: Turn) => Turn): Turn[] {
  return turns.map((turn) => (turn.id === turnId ? update(turn) : turn));
}
