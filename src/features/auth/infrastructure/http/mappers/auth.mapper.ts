import type { CurrentUser } from '@/src/features/auth/domain/models/current-user';
import type { SessionTokens } from '@/src/features/auth/domain/models/session-tokens';
import type { MeDto } from '@/src/features/auth/infrastructure/http/dto/me.dto';
import type { SessionTokensDto } from '@/src/features/auth/infrastructure/http/dto/session-tokens.dto';

function isSessionTokensDto(body: unknown): body is SessionTokensDto {
  return (
    typeof body === 'object' &&
    body !== null &&
    'accessToken' in body &&
    typeof body.accessToken === 'string' &&
    'refreshToken' in body &&
    typeof body.refreshToken === 'string'
  );
}

export function toSessionTokens(body: unknown): SessionTokens {
  if (!isSessionTokensDto(body)) {
    throw new Error('Le backend a renvoyé une réponse d’authentification invalide.');
  }
  return { accessToken: body.accessToken, refreshToken: body.refreshToken };
}

export function toCurrentUser(dto: MeDto): CurrentUser {
  return { id: dto.user.id, email: dto.user.email, role: dto.user.globalRole };
}
