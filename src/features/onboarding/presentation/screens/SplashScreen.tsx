import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import { Colors } from '@/src/core/theme/colors';
import { useSplashViewModel } from '@/src/features/onboarding/presentation/view-models/use-splash.view-model';

export default function SplashScreen() {
  useThemedStyles(styles);
  useSplashViewModel();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <AppLogo width={64} />
        <Text style={styles.title}>About-us</Text>
        <Text style={styles.tagline}>Vos documents. Des réponses fiables.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    marginTop: 28,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: Colors.textPrimary,
  },
  tagline: {
    marginTop: 10,
    fontSize: 14,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
});