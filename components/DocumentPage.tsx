import { useThemedStyles } from '@/services/theme';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { Colors } from '@/constants/colors';

const MIN_SCALE = 1;
const MAX_SCALE = 3;

export default function DocumentPage() {
  useThemedStyles(styles);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(Math.max(savedScale.value * e.scale, MIN_SCALE), MAX_SCALE);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.viewport}>
      <GestureDetector gesture={pinch}>
        <Animated.View style={[styles.page, animatedStyle]}>
          <Text style={styles.school}>SAINT JEAN INGÉNIEUR</Text>
          <Text style={styles.docTitle}>Règlement intérieur 2026</Text>
          <Text style={styles.section}>TITRE III · SCOLARITÉ</Text>
          <Text style={styles.article}>
            {'Article 12 — Passage en année\nsupérieure'}
          </Text>

          <Text style={[styles.body, styles.bodyFirst]}>
            {'Le jury examine les résultats de chaque\nétudiant à l’issue de l’année académique.'}
          </Text>

          <View style={styles.highlight}>
            <Text style={styles.body}>
              {'Le passage est soumis à la validation\ndes 60 crédits ECTS de l’année.'}
            </Text>
          </View>

          <Text style={styles.body}>
            {'La validation des stages obligatoires est\négalement requise. Le jury délibère sur\nl’ensemble du dossier pédagogique.'}
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { flex: 1, overflow: 'hidden' },
  page: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 36,
    backgroundColor: Colors.background,
  },
  school: {
    fontSize: 13,
    letterSpacing: 0.4,
    color: Colors.textSecondary,
  },
  docTitle: {
    marginTop: 26,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  section: {
    marginTop: 26,
    fontSize: 12,
    letterSpacing: 0.3,
    color: Colors.textSecondary,
  },
  article: {
    marginTop: 22,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  bodyFirst: { marginTop: 22 },
  highlight: {
    marginVertical: 22,
    marginHorizontal: -4,
    paddingHorizontal: 4,
    paddingVertical: 4,
    backgroundColor: Colors.highlight,
  },
});