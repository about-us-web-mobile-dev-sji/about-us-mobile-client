import { SessionRejectedError } from '@/src/features/auth/domain/errors/session-rejected.error';
import type { AuthGateway } from '@/src/features/auth/domain/ports/auth.gateway';
import type { SessionEvents } from '@/src/features/auth/domain/ports/session-events.port';
import type { TokenStorage } from '@/src/features/auth/domain/ports/token.storage';

/**
 * Renouvelle les jetons. Renvoie `false` sans session ou si le serveur la refuse
 * (jetons effacés, interface prévenue) ; une panne réseau remonte telle quelle.
 */
export class RefreshSession {
  constructor(
    private readonly gateway: AuthGateway,
    private readonly tokens: TokenStorage,
    private readonly events: SessionEvents,
  ) {}

  async execute(): Promise<boolean> {
    const refreshToken = await this.tokens.getRefreshToken();
    if (!refreshToken) {
      await this.tokens.clear();
      return false;
    }
    try {
      await this.tokens.save(await this.gateway.refresh(refreshToken));
      return true;
    } catch (error) {
      if (!(error instanceof SessionRejectedError)) throw error;
      await this.tokens.clear();
      this.events.sessionExpired(error.message);
      return false;
    }
  }
}
