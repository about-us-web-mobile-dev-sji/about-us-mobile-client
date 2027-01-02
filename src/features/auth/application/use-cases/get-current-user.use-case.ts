import type { CurrentUser } from '@/src/features/auth/domain/models/current-user';
import type { AuthGateway } from '@/src/features/auth/domain/ports/auth.gateway';

export class GetCurrentUser {
  constructor(private readonly gateway: AuthGateway) {}

  execute(): Promise<CurrentUser> {
    return this.gateway.getCurrentUser();
  }
}
