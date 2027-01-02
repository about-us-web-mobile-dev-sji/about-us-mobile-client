import type { CurrentUser } from '@/src/features/auth/domain/models/current-user';
import type { SessionTokens } from '@/src/features/auth/domain/models/session-tokens';

/** Port vers le serveur d'authentification. */
export interface AuthGateway {
  signInWithGoogle(idToken: string): Promise<SessionTokens>;
  /** Lève `SessionRejectedError` si le serveur refuse le jeton. */
  refresh(refreshToken: string): Promise<SessionTokens>;
  signOut(refreshToken: string): Promise<void>;
  getCurrentUser(): Promise<CurrentUser>;
}
