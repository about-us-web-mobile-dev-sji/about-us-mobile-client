import type { AuthRepository } from '@/src/features/auth/domain/auth.models';
import { httpAuthRepository } from '@/src/features/auth/infrastructure/auth.api';

// Seul endroit qui choisit l'implémentation du port.
export const authRepository: AuthRepository = httpAuthRepository;
