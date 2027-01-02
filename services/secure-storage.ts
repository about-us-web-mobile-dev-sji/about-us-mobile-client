import * as SecureStore from 'expo-secure-store';

export type TokenType = 'access' | 'refresh' | 'id';

class SecureStorageService {
  private readonly TOKEN_PREFIX = 'about-us.token.';
  private readonly USER_PREFIX = 'about-us.user.';

  /**
   * Sauvegarder un jeton de manière sécurisée
   */
  async saveToken(type: TokenType, token: string): Promise<void> {
    try {
      const key = `${this.TOKEN_PREFIX}${type}`;
      await SecureStore.setItemAsync(key, token);
      console.log(`[SecureStorageService] Token saved: ${type}`);
    } catch (error) {
      console.error(`[SecureStorageService] Failed to save token ${type}:`, error);
      throw error;
    }
  }

  /**
   * Récupérer un jeton
   */
  async getToken(type: TokenType): Promise<string | null> {
    try {
      const key = `${this.TOKEN_PREFIX}${type}`;
      const token = await SecureStore.getItemAsync(key);
      return token;
    } catch (error) {
      console.error(`[SecureStorageService] Failed to get token ${type}:`, error);
      return null;
    }
  }

  /**
   * Supprimer un jeton
   */
  async deleteToken(type: TokenType): Promise<void> {
    try {
      const key = `${this.TOKEN_PREFIX}${type}`;
      await SecureStore.deleteItemAsync(key);
      console.log(`[SecureStorageService] Token deleted: ${type}`);
    } catch (error) {
      console.error(`[SecureStorageService] Failed to delete token ${type}:`, error);
      throw error;
    }
  }

  /**
   * Supprimer tous les jetons
   */
  async clearAllTokens(): Promise<void> {
    try {
      const types: TokenType[] = ['access', 'refresh', 'id'];
      for (const type of types) {
        await this.deleteToken(type);
      }
      console.log('[SecureStorageService] All tokens cleared.');
    } catch (error) {
      console.error('[SecureStorageService] Failed to clear all tokens:', error);
      throw error;
    }
  }

  /**
   * Sauvegarder des informations utilisateur sensibles
   */
  async saveUserData(key: string, value: string): Promise<void> {
    try {
      const storageKey = `${this.USER_PREFIX}${key}`;
      await SecureStore.setItemAsync(storageKey, value);
      console.log(`[SecureStorageService] User data saved: ${key}`);
    } catch (error) {
      console.error(`[SecureStorageService] Failed to save user data ${key}:`, error);
      throw error;
    }
  }

  /**
   * Récupérer des informations utilisateur
   */
  async getUserData(key: string): Promise<string | null> {
    try {
      const storageKey = `${this.USER_PREFIX}${key}`;
      const value = await SecureStore.getItemAsync(storageKey);
      return value;
    } catch (error) {
      console.error(`[SecureStorageService] Failed to get user data ${key}:`, error);
      return null;
    }
  }

  /**
   * Supprimer des informations utilisateur
   */
  async deleteUserData(key: string): Promise<void> {
    try {
      const storageKey = `${this.USER_PREFIX}${key}`;
      await SecureStore.deleteItemAsync(storageKey);
      console.log(`[SecureStorageService] User data deleted: ${key}`);
    } catch (error) {
      console.error(`[SecureStorageService] Failed to delete user data ${key}:`, error);
      throw error;
    }
  }

  /**
   * Sauvegarder un objet JSON de manière sécurisée
   */
  async saveSecureObject<T>(key: string, object: T): Promise<void> {
    try {
      const json = JSON.stringify(object);
      await this.saveUserData(key, json);
    } catch (error) {
      console.error(`[SecureStorageService] Failed to save secure object ${key}:`, error);
      throw error;
    }
  }

  /**
   * Récupérer un objet JSON
   */
  async getSecureObject<T>(key: string): Promise<T | null> {
    try {
      const json = await this.getUserData(key);
      if (!json) return null;
      return JSON.parse(json) as T;
    } catch (error) {
      console.error(`[SecureStorageService] Failed to get secure object ${key}:`, error);
      return null;
    }
  }

  /**
   * Vérifier si un jeton existe
   */
  async hasToken(type: TokenType): Promise<boolean> {
    try {
      const token = await this.getToken(type);
      return token !== null && token.length > 0;
    } catch (error) {
      console.error(`[SecureStorageService] Failed to check token ${type}:`, error);
      return false;
    }
  }

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const accessToken = await this.getToken('access');
      return accessToken !== null && accessToken.length > 0;
    } catch (error) {
      console.error('[SecureStorageService] Failed to check authentication:', error);
      return false;
    }
  }

  /**
   * Sauvegarder les informations de session complètes
   */
  async saveSession(tokens: {
    accessToken: string;
    refreshToken?: string;
    idToken?: string;
  }): Promise<void> {
    try {
      await this.saveToken('access', tokens.accessToken);
      if (tokens.refreshToken) {
        await this.saveToken('refresh', tokens.refreshToken);
      }
      if (tokens.idToken) {
        await this.saveToken('id', tokens.idToken);
      }
      console.log('[SecureStorageService] Session saved.');
    } catch (error) {
      console.error('[SecureStorageService] Failed to save session:', error);
      throw error;
    }
  }

  /**
   * Récupérer toute la session
   */
  async getSession(): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    idToken: string | null;
  }> {
    try {
      const [accessToken, refreshToken, idToken] = await Promise.all([
        this.getToken('access'),
        this.getToken('refresh'),
        this.getToken('id'),
      ]);

      return { accessToken, refreshToken, idToken };
    } catch (error) {
      console.error('[SecureStorageService] Failed to get session:', error);
      return { accessToken: null, refreshToken: null, idToken: null };
    }
  }

  /**
   * Nettoyer toutes les données sécurisées
   */
  async clearAll(): Promise<void> {
    try {
      await this.clearAllTokens();
      // Note: SecureStore ne permet pas d'énumérer toutes les clés,
      // donc on doit connaître les clés à supprimer
      console.log('[SecureStorageService] All secure data cleared.');
    } catch (error) {
      console.error('[SecureStorageService] Failed to clear all data:', error);
      throw error;
    }
  }
}

export const secureStorage = new SecureStorageService();
