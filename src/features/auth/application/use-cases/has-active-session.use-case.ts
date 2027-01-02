import type { TokenStorage } from '@/src/features/auth/domain/ports/token.storage';

/** Une session existe tant qu'un jeton de rafraîchissement est gardé sur l'appareil. */
export class HasActiveSession {
  constructor(private readonly tokens: TokenStorage) {}

  async execute(): Promise<boolean> {
    return Boolean(await this.tokens.getRefreshToken());
  }
}
