import { GoogleSignInCancelledError } from '@/src/features/auth/domain/errors/google-sign-in-cancelled.error';
import type { AuthGateway } from '@/src/features/auth/domain/ports/auth.gateway';
import type { GoogleIdentityProvider } from '@/src/features/auth/domain/ports/google-identity.provider';
import type { TokenStorage } from '@/src/features/auth/domain/ports/token.storage';

/** Obtient un jeton Google, ouvre une session sur le serveur et garde ses jetons. */
export class SignInWithGoogle {
  constructor(
    private readonly google: GoogleIdentityProvider,
    private readonly gateway: AuthGateway,
    private readonly tokens: TokenStorage,
  ) {}

  async execute(): Promise<void> {
    const idToken = await this.google.requestIdToken();
    if (!idToken) throw new GoogleSignInCancelledError();
    const session = await this.gateway.signInWithGoogle(idToken);
    await this.tokens.save(session);
  }
}
