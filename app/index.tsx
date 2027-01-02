import { useThemedStyles } from '@/services/theme';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/services/language';
import { useTheme } from '@/services/theme';

const SPLASH_DURATION_MS = 2000;

export default function SplashScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useLanguage();
  const { colors } = useTheme();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      router.replace('/walkthrough');
    }, SPLASH_DURATION_MS);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [router]);

  const onAppearancePress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    router.push('/settings/appearance');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(600)} style={styles.content}>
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
      </Animated.View>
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