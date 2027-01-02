import { create, type AxiosInstance } from 'axios';

import { env } from '@/src/core/config/env';
import { NetworkError } from '@/src/core/http/http-error';

const TIMEOUT_MS = 30_000;

function baseUrl(): string {
  const value = env.apiUrl;
  if (!value) throw new NetworkError('Configurez EXPO_PUBLIC_API_URL pour joindre le backend.');
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new NetworkError('EXPO_PUBLIC_API_URL doit être une URL valide.');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new NetworkError('EXPO_PUBLIC_API_URL doit utiliser HTTP ou HTTPS.');
  }
  return value.replace(/\/+$/, '');
}

/**
 * Instance axios de base : URL de l'API, délai et JSON. L'URL est lue à chaque
 * requête pour qu'une configuration absente donne une erreur claire au lieu
 * d'empêcher l'application de démarrer.
 */
export function createHttpClient(): AxiosInstance {
  const client = create({
    timeout: TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' },
  });
  client.interceptors.request.use((config) => {
    config.baseURL = baseUrl();
    return config;
  });
  return client;
}
