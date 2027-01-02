import { useThemedStyles } from '@/services/theme';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import GoogleButton from '@/components/GoogleButton';
import { Colors } from '@/constants/colors';

export default function LoginScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { height } = useWindowDimensions();

  // Pas de backend : la connexion Google est simulée.
  const onGoogleSignIn = () => {
    router.replace('/new-chat');
  };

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
        <GoogleButton label="Se connecter avec Google" onPress={onGoogleSignIn} />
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
  actions: { paddingHorizontal: 10 },
  hint: {
    marginTop: 14,
    fontSize: 13,
    textAlign: 'center',
    color: Colors.textSecondary,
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