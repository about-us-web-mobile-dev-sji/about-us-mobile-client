import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { SessionTokens } from '@/src/features/auth/domain/models/session-tokens';
import type { TokenStorage } from '@/src/features/auth/domain/ports/token.storage';

const ACCESS_TOKEN_KEY = 'about-us.access-token';
const REFRESH_TOKEN_KEY = 'about-us.refresh-token';

/** Adaptateur SecureStore du port TokenStorage ; en mémoire sur le web (pas de SecureStore). */
export class SecureStoreTokenStorage implements TokenStorage {
  private webTokens: Partial<SessionTokens> = {};

  async getAccessToken(): Promise<string | null> {
    if (Platform.OS === 'web') return this.webTokens.accessToken ?? null;
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  }

  async getRefreshToken(): Promise<string | null> {
    if (Platform.OS === 'web') return this.webTokens.refreshToken ?? null;
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  }

  async save(tokens: SessionTokens): Promise<void> {
    if (Platform.OS === 'web') {
      this.webTokens = { ...tokens };
      return;
    }
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
    ]);
  }

  async clear(): Promise<void> {
    if (Platform.OS === 'web') {
      this.webTokens = {};
      return;
    }
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  }
}
