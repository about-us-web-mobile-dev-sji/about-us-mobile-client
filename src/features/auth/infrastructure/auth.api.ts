import { request } from '@/src/core/api/client';
import { authenticatedRequest, authResponse } from '@/src/core/api/authenticated-request';
import { clearTokens, getRefreshToken, saveTokens } from '@/src/core/api/session-store';
import type { AuthRepository, CurrentSession } from '@/src/features/auth/domain/auth.models';

export async function signInWithGoogle(idToken: string) {
  const body = await request<unknown>('/auth/mobile/login/google', {
    method: 'POST',
    body: JSON.stringify({ idToken }),
  });
  await saveTokens(authResponse(body));
}

export async function signOut() {
  const refreshToken = await getRefreshToken();
  try {
    if (refreshToken) {
      await request<void>('/auth/mobile/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    await clearTokens();
  }
}

export function getCurrentUser() {
  return authenticatedRequest<CurrentSession>('/auth/me');
}

/** Implémentation HTTP du port AuthRepository. */
export const httpAuthRepository: AuthRepository = { signInWithGoogle, signOut, getCurrentUser };
