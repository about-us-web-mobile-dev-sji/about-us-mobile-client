import { request } from '@/src/core/api/client';
import { authenticatedRequest, authResponse } from '@/src/core/api/authenticated-request';
import { clearTokens, getRefreshToken, saveTokens } from '@/src/core/api/session-store';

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
  return authenticatedRequest<{
    user: { id: string; email: string; globalRole: string };
    subjectId: string;
    sessionId: string;
  }>('/auth/me');
}
