import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import { Colors } from '@/constants/colors';

const SPLASH_DURATION_MS = 2000;

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/walkthrough');
    }, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Animated.View entering={FadeIn.duration(600)} style={styles.content}>
        <AppLogo width={64} />
        <Text style={styles.title}>About-us</Text>
        <Text style={styles.tagline}>Vos documents. Des réponses fiables.</Text>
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
});