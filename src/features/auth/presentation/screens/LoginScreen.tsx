import { useThemedStyles } from '@/src/core/theme/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GoogleAuth } from 'react-native-google-auth';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import GoogleButton from '@/src/features/auth/presentation/components/GoogleButton';
import { env } from '@/src/core/config/env';
import { Colors } from '@/src/core/theme/colors';
import { authRepository } from '@/src/features/auth/application/auth-repository';

export default function LoginScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { height } = useWindowDimensions();
  const onLoginSuccess = useCallback(() => router.replace('/new-chat'), [router]);
  const webClientId = env.googleWebClientId;
  const iosClientId = env.googleIosClientId;
  const googleConfigured =
    Boolean(webClientId) && (Platform.OS !== 'ios' || Boolean(iosClientId));

  useEffect(() => {
    if (typeof reason === 'string' && reason.length > 0) {
      Alert.alert('Session expirée', reason);
      router.setParams({ reason: undefined });
    }
  }, [reason, router]);

  return (
    <SafeAreaView style={styles.container}>

      <View style={[styles.header, { marginTop: height * 0.17 }]}>
        <AppLogo width={48} />
        <Text style={styles.title}>About-us</Text>
        <Text style={styles.subtitle}>
          {'Les réponses de votre école,\nà partir de ses documents.'}
        </Text>
      </View>

      <View style={[styles.actions, { marginTop: height * 0.13 }]}>
        {googleConfigured && webClientId ? (
          <GoogleLogin
            webClientId={webClientId}
            iosClientId={iosClientId}
            onSuccess={onLoginSuccess}
          />
        ) : (
          <>
            <GoogleButton
              label="Connexion Google non configurée"
              onPress={() =>
                Alert.alert(
                  'Configuration requise',
                  Platform.OS === 'ios'
                    ? 'Renseignez EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID et EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID dans .env.'
                    : 'Renseignez EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID dans .env.',
                )
              }
            />
            <Text style={styles.configWarning}>
              Ajoutez l’identifiant OAuth Web dans .env. Sur iOS, ajoutez aussi l’identifiant iOS.
            </Text>
          </>
        )}
        <Text style={styles.hint}>Utilisez le compte Google de votre école</Text>
      </View>

      <View style={styles.spacer} />

      <Text style={styles.legal}>
        {'En continuant, vous acceptez les CGU\net la politique de confidentialité.'}
      </Text>
    </SafeAreaView>
  );
}

function GoogleLogin({
  webClientId,
  iosClientId,
  onSuccess,
}: {
  webClientId: string;
  iosClientId?: string;
  onSuccess: () => void;
}) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [configurationError, setConfigurationError] = useState<string>();

  useEffect(() => {
    let active = true;
    GoogleAuth.configure({
      webClientId,
      ...(iosClientId ? { iosClientId } : {}),
    })
      .then(() => {
        if (active) setIsReady(true);
      })
      .catch((error: unknown) => {
        if (active) {
          setConfigurationError(
            error instanceof Error ? error.message : 'Configuration Google invalide.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [iosClientId, webClientId]);

  const onPress = async () => {
    if (isSigningIn) return;
    if (!isReady) {
      Alert.alert(
        'Connexion Google',
        configurationError ?? 'La configuration Google n’est pas encore prête.',
      );
      return;
    }
    setIsSigningIn(true);
    try {
      const result = await GoogleAuth.presentSignIn();
      if (result.type === 'cancelled') {
        Alert.alert(
          'Connexion Google interrompue',
          'Google n’a pas renvoyé de jeton après le choix du compte. Si cela se reproduit, vérifiez que le client OAuth Android correspond au package de l’application et au SHA-1 du certificat de ce build, et que le client Web est dans le même projet Google Cloud.',
        );
        return;
      }
      await authRepository.signInWithGoogle(result.data.idToken);
      onSuccess();
    } catch (error) {
      Alert.alert(
        'Connexion impossible',
        error instanceof Error ? error.message : 'La connexion Google a échoué.',
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <GoogleButton
      label={isSigningIn ? 'Connexion en cours…' : 'Se connecter avec Google'}
      onPress={onPress}
      disabled={isSigningIn}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { alignItems: 'center', paddingHorizontal: 24 },
  title: {
    marginTop: 28,
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  actions: { paddingHorizontal: 16 },
  hint: {
    marginTop: 12,
    fontSize: 13,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  configWarning: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: Colors.danger,
  },
  spacer: { flex: 1 },
  legal: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
});