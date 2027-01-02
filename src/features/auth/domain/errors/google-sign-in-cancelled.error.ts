/** Google n'a pas renvoyé de jeton après le choix du compte. */
export class GoogleSignInCancelledError extends Error {
  constructor() {
    super('Google n’a pas renvoyé de jeton après le choix du compte.');
    this.name = 'GoogleSignInCancelledError';
  }
}
