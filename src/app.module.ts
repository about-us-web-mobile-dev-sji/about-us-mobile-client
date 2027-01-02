import { router } from 'expo-router';

import { env } from '@/src/core/config/env';
import { installAuthInterceptor } from '@/src/core/http/auth.interceptor';
import { createHttpClient } from '@/src/core/http/http-client';
import { createAuthModule } from '@/src/features/auth/auth.module';
import { createChatModule } from '@/src/features/chat/chat.module';
import { createDocumentsModule } from '@/src/features/documents/documents.module';
import { createSettingsModule } from '@/src/features/settings/settings.module';

/**
 * Composition de l'application : le seul endroit qui crée les clients HTTP et
 * les modules des features, dans l'ordre où ils dépendent les uns des autres.
 */

/** Sans jeton : connexion, rafraîchissement et déconnexion. */
const publicHttp = createHttpClient();
/** Avec jeton et rafraîchissement automatique : tout le reste. */
export const http = createHttpClient();

export const authModule = createAuthModule({
  publicHttp,
  http,
  google: { webClientId: env.googleWebClientId, iosClientId: env.googleIosClientId },
  sessionEvents: {
    sessionExpired: (message) => router.replace({ pathname: '/login', params: { reason: message } }),
  },
});

installAuthInterceptor(http, authModule.accessTokenSource);

export const chatModule = createChatModule({ http });
export const documentsModule = createDocumentsModule({ http, spaceId: env.espaceId });
export const settingsModule = createSettingsModule();
