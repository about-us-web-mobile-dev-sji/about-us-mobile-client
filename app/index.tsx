import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import { Colors } from '@/constants/colors';
import { getRefreshToken } from '@/services/api/session-store';
import { useLanguage } from '@/services/language';
import { useTheme, useThemedStyles } from '@/services/theme';

const SPLASH_DURATION_MS = 1000;

export default function SplashScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set when the user opens the appearance screen: the automatic redirect is then skipped.
  const cancelledRef = useRef(false);
  const { t } = useLanguage();
  const { colors } = useTheme();

  useEffect(() => {
    cancelledRef.current = false;

    const redirect = async () => {
      const startedAt = Date.now();
      let target: '/new-chat' | '/walkthrough' = '/walkthrough';

      try {
        const refreshToken = await getRefreshToken();
        target = refreshToken ? '/new-chat' : '/walkthrough';
      } catch {
        target = '/walkthrough';
      }

      if (cancelledRef.current) return;
      const remaining = Math.max(0, SPLASH_DURATION_MS - (Date.now() - startedAt));
      timerRef.current = setTimeout(() => {
        if (!cancelledRef.current) {
          router.replace(target);
        }
      }, remaining);
    };

    void redirect();

    return () => {
      cancelledRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [router]);

  const onAppearancePress = () => {
    cancelledRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    router.push('/settings/appearance');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <AppLogo width={64} />
        <Text style={styles.title}>About-us</Text>
        <Text style={styles.tagline}>Vos documents. Des réponses fiables.</Text>
        <Pressable
          onPress={onAppearancePress}
          accessibilityRole="link"
          accessibilityLabel={t('index.appearanceLink')}
          style={({ pressed }) => [
            styles.appearanceLink,
            {
              borderColor: colors.primary,
              backgroundColor: pressed ? colors.surface : colors.background,
            },
          ]}
        >
          <Text style={[styles.appearanceLinkText, { color: colors.primary }]}>
            {t('index.appearanceLink')}
          </Text>
        </Pressable>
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
  appearanceLink: {
    marginTop: 28,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  appearanceLinkText: {
    fontSize: 15,
    fontWeight: '600',
  },
});