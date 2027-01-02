import { isAxiosError, type AxiosInstance } from 'axios';

import { toHttpError } from '@/src/core/http/http-error';
import { SessionRejectedError } from '@/src/features/auth/domain/errors/session-rejected.error';
import type { CurrentUser } from '@/src/features/auth/domain/models/current-user';
import type { SessionTokens } from '@/src/features/auth/domain/models/session-tokens';
import type { AuthGateway } from '@/src/features/auth/domain/ports/auth.gateway';
import type { MeDto } from '@/src/features/auth/infrastructure/http/dto/me.dto';
import { toCurrentUser, toSessionTokens } from '@/src/features/auth/infrastructure/http/mappers/auth.mapper';

/**
 * Adaptateur HTTP du port AuthGateway. `publicHttp` n'a pas d'intercepteur de jeton
 * (connexion, rafraîchissement, déconnexion) ; `http` en a un (`/auth/me`).
 */
export class AxiosAuthGateway implements AuthGateway {
  constructor(
    private readonly publicHttp: AxiosInstance,
    private readonly http: AxiosInstance,
  ) {}

  async signInWithGoogle(idToken: string): Promise<SessionTokens> {
    try {
      const { data } = await this.publicHttp.post<unknown>('/auth/mobile/login/google', { idToken });
      return toSessionTokens(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async refresh(refreshToken: string): Promise<SessionTokens> {
    try {
      const { data } = await this.publicHttp.post<unknown>('/auth/mobile/refresh', { refreshToken });
      return toSessionTokens(data);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) throw new SessionRejectedError();
      throw toHttpError(error);
    }
  }

  async signOut(refreshToken: string): Promise<void> {
    try {
      await this.publicHttp.post('/auth/mobile/logout', { refreshToken });
    } catch (error) {
      throw toHttpError(error);
    }
  }

  async getCurrentUser(): Promise<CurrentUser> {
    try {
      const { data } = await this.http.get<MeDto>('/auth/me');
      return toCurrentUser(data);
    } catch (error) {
      throw toHttpError(error);
    }
  }
}
