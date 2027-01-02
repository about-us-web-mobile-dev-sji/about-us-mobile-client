import { FlatList, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWalkthroughViewModel } from '@/src/features/onboarding/presentation/view-models/use-walkthrough.view-model';
import PaginationDots from '@/src/shared/ui/PaginationDots';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Image } from '@/src/shared/ui/gluestack/image';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function WalkthroughScreen() {
  const { width } = useWindowDimensions();
  const { slides, listRef, index, isLast, skip, next, onScrollEnd } = useWalkthroughViewModel(width);
  const imageSize = Math.min(width * 0.74, 300);

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <Box className="h-11 items-end justify-center px-6">
          <Pressable onPress={skip} hitSlop={12} accessibilityRole="button">
            <Text className="text-sm text-muted-foreground">Passer</Text>
          </Pressable>
        </Box>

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
            <VStack className="flex-1 items-center justify-center px-8" style={{ width }}>
              <Image source={item.image} size="none" style={{ width: imageSize, height: imageSize }} resizeMode="contain" alt="" />
              <Heading className="mt-7 text-center text-[22px] font-bold leading-[29px] text-foreground">{item.title}</Heading>
              <Text className="mt-[18px] text-center text-[15px] leading-[23px] text-muted-foreground">{item.description}</Text>
            </VStack>
          )}
        />

        <HStack className="items-center justify-between px-6 pb-6 pt-3">
          <PaginationDots total={slides.length} activeIndex={index} />
          <Pressable onPress={next} hitSlop={12} accessibilityRole="button">
            <Text className="text-[15px] font-semibold text-primary">{isLast ? 'Commencer' : 'Suivant'}</Text>
          </Pressable>
        </HStack>
      </SafeAreaView>
    </Box>
  );
}
