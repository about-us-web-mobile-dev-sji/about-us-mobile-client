import { env } from '@/src/core/config/env';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function apiBaseUrl() {
  const value = env.apiUrl;
  if (!value) {
    throw new ApiError('Configurez EXPO_PUBLIC_API_URL pour joindre le backend.');
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ApiError('EXPO_PUBLIC_API_URL doit être une URL valide.');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ApiError('EXPO_PUBLIC_API_URL doit utiliser HTTP ou HTTPS.');
  }
  return value.replace(/\/+$/, '');
}

function responseMessage(body: unknown, fallback: string) {
  if (body && typeof body === 'object' && 'message' in body) {
    const message = body.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
      return message.join('\n');
    }
  }
  return fallback;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiBaseUrl()}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const body = await readBody(response);
  if (!response.ok) {
    throw new ApiError(responseMessage(body, 'Une erreur est survenue.'), response.status);
  }
  return body as T;
}
