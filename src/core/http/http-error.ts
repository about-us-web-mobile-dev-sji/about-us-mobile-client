import { isAxiosError } from 'axios';

/** Le serveur n'a pas pu être joint (pas de réseau, délai dépassé, URL invalide). */
export class NetworkError extends Error {
  constructor(message = 'Le serveur est injoignable. Vérifiez votre connexion.') {
    super(message);
    this.name = 'NetworkError';
  }
}

/** Le serveur a répondu avec un statut d'erreur. */
export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/** Message du serveur : `message` peut être une chaîne ou une liste (validation NestJS). */
function serverMessage(body: unknown): string | undefined {
  if (!body || typeof body !== 'object' || !('message' in body)) return undefined;
  const { message } = body;
  if (typeof message === 'string') return message;
  if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
    return message.join('\n');
  }
  return undefined;
}

/** Traduit toute erreur levée par axios en NetworkError ou HttpError. */
export function toHttpError(error: unknown): Error {
  if (error instanceof HttpError || error instanceof NetworkError) return error;
  if (!isAxiosError(error)) return error instanceof Error ? error : new Error(String(error));
  if (!error.response) return new NetworkError();
  return new HttpError(
    serverMessage(error.response.data) ?? 'Une erreur est survenue.',
    error.response.status,
  );
}
