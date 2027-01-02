import type { AuthGateway } from '@/src/features/auth/domain/ports/auth.gateway';
import type { TokenStorage } from '@/src/features/auth/domain/ports/token.storage';

/** Ferme la session sur le serveur ; les jetons locaux sont effacés même si le serveur échoue. */
export class SignOut {
  constructor(
    private readonly gateway: AuthGateway,
    private readonly tokens: TokenStorage,
  ) {}

  async execute(): Promise<void> {
    const refreshToken = await this.tokens.getRefreshToken();
    try {
      if (refreshToken) await this.gateway.signOut(refreshToken);
    } finally {
      await this.tokens.clear();
    }
  }
}
