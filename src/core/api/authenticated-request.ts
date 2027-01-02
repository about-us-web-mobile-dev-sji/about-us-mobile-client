import { router } from 'expo-router';

import { ApiError, request } from '@/src/core/api/client';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '@/src/core/api/session-store';

type AuthResponse = {
  accessToken: string;
  refreshToken: string;
};

const SESSION_EXPIRED_MESSAGE = 'Session expirée, reconnectez-vous';

let refreshTask: Promise<boolean> | undefined;

function authResponse(body: unknown): AuthResponse {
  if (
    !body ||
    typeof body !== 'object' ||
    !('accessToken' in body) ||
    typeof body.accessToken !== 'string' ||
    !('refreshToken' in body) ||
    typeof body.refreshToken !== 'string'
  ) {
    throw new ApiError('Le backend a renvoyé une réponse d’authentification invalide.');
  }
  return { accessToken: body.accessToken, refreshToken: body.refreshToken };
}

function redirectToLogin(message: string) {
  router.replace({ pathname: '/login', params: { reason: message } });
}

async function refreshSession(): Promise<boolean> {
  if (refreshTask) return refreshTask;

  refreshTask = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await clearTokens();
      return false;
    }

    try {
      const body = await request<unknown>('/auth/mobile/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
      await saveTokens(authResponse(body));
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await clearTokens();
        redirectToLogin(SESSION_EXPIRED_MESSAGE);
        return false;
      }
      throw error;
    }
  })();

  try {
    return await refreshTask;
  } finally {
    refreshTask = undefined;
  }
}

export async function authenticatedRequest<T>(
  path: string,
  init: RequestInit = {},
  canRefresh = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  const accessToken = await getAccessToken();
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  try {
    return await request<T>(path, { ...init, headers });
  } catch (error) {
    if (
      !canRefresh ||
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      !(await refreshSession())
    ) {
      throw error;
    }
    return authenticatedRequest<T>(path, init, false);
  }
}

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
