import type { AxiosInstance } from 'axios';

import type { AccessTokenSource } from '@/src/core/http/access-token.source';
import { GetCurrentUser } from '@/src/features/auth/application/use-cases/get-current-user.use-case';
import { HasActiveSession } from '@/src/features/auth/application/use-cases/has-active-session.use-case';
import { RefreshSession } from '@/src/features/auth/application/use-cases/refresh-session.use-case';
import { SignInWithGoogle } from '@/src/features/auth/application/use-cases/sign-in-with-google.use-case';
import { SignOut } from '@/src/features/auth/application/use-cases/sign-out.use-case';
import type { SessionEvents } from '@/src/features/auth/domain/ports/session-events.port';
import { NativeGoogleIdentityProvider } from '@/src/features/auth/infrastructure/google/native-google-identity.provider';
import { AxiosAuthGateway } from '@/src/features/auth/infrastructure/http/axios-auth.gateway';
import { SecureStoreTokenStorage } from '@/src/features/auth/infrastructure/storage/secure-store-token.storage';

type AuthModuleDependencies = {
  publicHttp: AxiosInstance;
  http: AxiosInstance;
  google: { webClientId?: string; iosClientId?: string };
  sessionEvents: SessionEvents;
};

/** Composition de la feature auth : branche les adaptateurs sur les cas d'usage. */
export function createAuthModule({ publicHttp, http, google, sessionEvents }: AuthModuleDependencies) {
  const gateway = new AxiosAuthGateway(publicHttp, http);
  const tokens = new SecureStoreTokenStorage();
  const identity = new NativeGoogleIdentityProvider(google);
  const refreshSession = new RefreshSession(gateway, tokens, sessionEvents);

  const accessTokenSource: AccessTokenSource = {
    getAccessToken: () => tokens.getAccessToken(),
    refresh: () => refreshSession.execute(),
  };

  return {
    accessTokenSource,
    googleSignInAvailable: identity.isConfigured(),
    signInWithGoogle: new SignInWithGoogle(identity, gateway, tokens),
    signOut: new SignOut(gateway, tokens),
    getCurrentUser: new GetCurrentUser(gateway),
    hasActiveSession: new HasActiveSession(tokens),
  };
}

export type AuthModule = ReturnType<typeof createAuthModule>;
