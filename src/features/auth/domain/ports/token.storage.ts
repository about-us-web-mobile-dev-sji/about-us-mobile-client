import type { SessionTokens } from '@/src/features/auth/domain/models/session-tokens';

/** Port de stockage des jetons sur l'appareil. */
export interface TokenStorage {
  getAccessToken(): Promise<string | null>;
  getRefreshToken(): Promise<string | null>;
  save(tokens: SessionTokens): Promise<void>;
  clear(): Promise<void>;
}
