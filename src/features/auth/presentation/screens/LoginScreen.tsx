import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import GoogleButton from '@/src/features/auth/presentation/components/GoogleButton';
import { useLoginViewModel } from '@/src/features/auth/presentation/view-models/use-login.view-model';
import { Colors } from '@/src/core/theme/colors';

export default function LoginScreen() {
  useThemedStyles(styles);
  const { height } = useWindowDimensions();
  const { googleConfigured, signingIn, signIn, explainMissingConfiguration } = useLoginViewModel();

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
        {googleConfigured ? (
          <GoogleButton
            label={signingIn ? 'Connexion en cours…' : 'Se connecter avec Google'}
            onPress={signIn}
            disabled={signingIn}
          />
        ) : (
          <>
            <GoogleButton label="Connexion Google non configurée" onPress={explainMissingConfiguration} />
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