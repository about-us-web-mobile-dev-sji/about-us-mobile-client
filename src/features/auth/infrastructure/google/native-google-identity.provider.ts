import { Platform } from 'react-native';
import { GoogleAuth } from 'react-native-google-auth';

import type { GoogleIdentityProvider } from '@/src/features/auth/domain/ports/google-identity.provider';

type GoogleClientIds = { webClientId?: string; iosClientId?: string };

/** Adaptateur react-native-google-auth du port GoogleIdentityProvider. */
export class NativeGoogleIdentityProvider implements GoogleIdentityProvider {
  private configured: Promise<void> | null = null;

  constructor(private readonly clientIds: GoogleClientIds) {}

  isConfigured(): boolean {
    const { webClientId, iosClientId } = this.clientIds;
    return Boolean(webClientId) && (Platform.OS !== 'ios' || Boolean(iosClientId));
  }

  async requestIdToken(): Promise<string | null> {
    await this.configure();
    const result = await GoogleAuth.presentSignIn();
    return result.type === 'cancelled' ? null : result.data.idToken;
  }

  /** Configure le SDK une seule fois, au premier besoin. */
  private configure(): Promise<void> {
    const { webClientId, iosClientId } = this.clientIds;
    if (!webClientId) return Promise.reject(new Error('Connexion Google non configurée.'));
    this.configured ??= GoogleAuth.configure({
      webClientId,
      ...(iosClientId ? { iosClientId } : {}),
    }).catch((error: unknown) => {
      this.configured = null;
      throw error instanceof Error ? error : new Error('Configuration Google invalide.');
    });
    return this.configured;
  }
}
