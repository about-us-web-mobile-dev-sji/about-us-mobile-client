import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import type { AccessTokenSource } from '@/src/core/http/access-token.source';

type RetriableRequest = InternalAxiosRequestConfig & { _retried?: boolean };

/**
 * Ajoute le jeton d'accès à chaque requête. Sur un 401, rafraîchit la session
 * une seule fois (les requêtes simultanées attendent le même rafraîchissement)
 * puis rejoue la requête ; sans rafraîchissement possible, le 401 remonte.
 */
export function installAuthInterceptor(client: AxiosInstance, tokens: AccessTokenSource) {
  let refreshing: Promise<boolean> | null = null;

  const refreshOnce = () => {
    refreshing ??= tokens.refresh().finally(() => {
      refreshing = null;
    });
    return refreshing;
  };

  client.interceptors.request.use(async (config) => {
    const accessToken = await tokens.getAccessToken();
    if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
    return config;
  });

  client.interceptors.response.use(undefined, async (error: AxiosError) => {
    const request = error.config as RetriableRequest | undefined;
    if (error.response?.status !== 401 || !request || request._retried) throw error;

    request._retried = true;
    if (!(await refreshOnce())) throw error;
    return client.request(request);
  });
}
