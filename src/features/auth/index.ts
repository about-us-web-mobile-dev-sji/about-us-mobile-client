// API publique de la feature auth, pour les autres features.
export { authRepository } from './application/auth-repository';
export { hasStoredSession } from './application/has-stored-session';
export { useCurrentUser } from './application/use-current-user';
export type { CurrentUser } from './domain/auth.models';
