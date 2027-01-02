import { useThemedStyles } from '@/src/core/theme/theme';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import { Colors } from '@/src/core/theme/colors';
import { getRefreshToken } from '@/src/core/api/session-store';

const SPLASH_DURATION_MS = 1000;

export default function SplashScreen() {
  useThemedStyles(styles);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const redirect = async () => {
      const startedAt = Date.now();
      let target: '/new-chat' | '/walkthrough' = '/walkthrough';

      try {
        const refreshToken = await getRefreshToken();
        target = refreshToken ? '/new-chat' : '/walkthrough';
      } catch {
        target = '/walkthrough';
      }

      const remaining = Math.max(0, SPLASH_DURATION_MS - (Date.now() - startedAt));
      timer = setTimeout(() => {
        if (!cancelled) {
          router.replace(target);
        }
      }, remaining);
    };

    void redirect();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [router]);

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