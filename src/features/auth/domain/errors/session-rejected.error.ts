/** Le serveur refuse le jeton de rafraîchissement : la session est terminée. */
export class SessionRejectedError extends Error {
  constructor() {
    super('Session expirée, reconnectez-vous');
    this.name = 'SessionRejectedError';
  }
}
