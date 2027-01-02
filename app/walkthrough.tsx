import { useThemedStyles } from '@/src/core/theme/theme';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PaginationDots from '@/src/shared/ui/PaginationDots';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Slide = {
  id: string;
  image: number;
  title: string;
  description: string;
};

// Données mockées. Seul le slide 1 vient de la maquette ;
// les slides 2 et 3 sont des textes provisoires à remplacer.
const SLIDES: Slide[] = [
  {
    id: '1',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Posez vos questions\nà vos documents',
    description: 'Les documents de votre école,\nsimplement dans une conversation.',
  },
  {
    id: '2',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Des réponses\nclaires et fiables',
    description: 'Chaque réponse s’appuie sur\nvos documents.',
  },
  {
    id: '3',
    image: require('@/assets/images/walkthrough-1.png'),
    title: 'Commencez\ndès maintenant',
    description: 'Connectez-vous pour retrouver\nvos documents.',
  },
];

export default function WalkthroughScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const isLast = index === SLIDES.length - 1;
  const imageSize = Math.min(width * 0.74, 300);

  const goToLogin = () => router.replace('/login');

  const onNext = () => {
    if (isLast) {
      goToLogin();
      return;
    }
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.topBar}>
        <Pressable onPress={goToLogin} hitSlop={12} accessibilityRole="button">
          <Text style={styles.skip}>Passer</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Image
              source={item.image}
              style={{ width: imageSize, height: imageSize }}
              contentFit="contain"
            />
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <PaginationDots total={SLIDES.length} activeIndex={index} />
        <Pressable onPress={onNext} hitSlop={12} accessibilityRole="button">
          <Text style={styles.next}>{isLast ? 'Commencer' : 'Suivant'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  skip: { fontSize: 14, color: Colors.textSecondary },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    marginTop: 28,
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  description: {
    marginTop: 18,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  next: { fontSize: 15, fontWeight: '600', color: Colors.primary },
});