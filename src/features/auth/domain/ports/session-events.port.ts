/** Port de notification : prévient l'interface que la session a expiré. */
export interface SessionEvents {
  sessionExpired(message: string): void;
}
