import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { authModule } from '@/src/app.module';
import { GoogleSignInCancelledError } from '@/src/features/auth/domain/errors/google-sign-in-cancelled.error';

const CANCELLED_HELP =
  'Google n’a pas renvoyé de jeton après le choix du compte. Si cela se reproduit, vérifiez que le client OAuth Android correspond au package de l’application et au SHA-1 du certificat de ce build, et que le client Web est dans le même projet Google Cloud.';

const MISSING_CONFIGURATION =
  Platform.OS === 'ios'
    ? 'Renseignez EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID et EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID dans .env.'
    : 'Renseignez EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID dans .env.';

/** État et actions de l'écran de connexion. */
export function useLoginViewModel() {
  const router = useRouter();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const [signingIn, setSigningIn] = useState(false);

  // Arrivée depuis une session expirée : on le dit une fois.
  useEffect(() => {
    if (typeof reason === 'string' && reason.length > 0) {
      Alert.alert('Session expirée', reason);
      router.setParams({ reason: undefined });
    }
  }, [reason, router]);

  const signIn = useCallback(async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await authModule.signInWithGoogle.execute();
      router.replace('/new-chat');
    } catch (error) {
      if (error instanceof GoogleSignInCancelledError) {
        Alert.alert('Connexion Google interrompue', CANCELLED_HELP);
      } else {
        Alert.alert(
          'Connexion impossible',
          error instanceof Error ? error.message : 'La connexion Google a échoué.',
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, [router, signingIn]);

  const explainMissingConfiguration = useCallback(() => {
    Alert.alert('Configuration requise', MISSING_CONFIGURATION);
  }, []);

  return {
    googleConfigured: authModule.googleSignInAvailable,
    signingIn,
    signIn,
    explainMissingConfiguration,
  };
}
