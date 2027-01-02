import { useThemedStyles } from '@/src/core/theme/theme';
import { Image } from 'expo-image';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PaginationDots from '@/src/shared/ui/PaginationDots';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';
import { useWalkthroughViewModel } from '@/src/features/onboarding/presentation/view-models/use-walkthrough.view-model';

export default function WalkthroughScreen() {
  useThemedStyles(styles);
  const { width } = useWindowDimensions();
  const { slides, listRef, index, isLast, skip, next, onScrollEnd } = useWalkthroughViewModel(width);
  const imageSize = Math.min(width * 0.74, 300);

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.topBar}>
        <Pressable onPress={skip} hitSlop={12} accessibilityRole="button">
          <Text style={styles.skip}>Passer</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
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
        <PaginationDots total={slides.length} activeIndex={index} />
        <Pressable onPress={next} hitSlop={12} accessibilityRole="button">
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