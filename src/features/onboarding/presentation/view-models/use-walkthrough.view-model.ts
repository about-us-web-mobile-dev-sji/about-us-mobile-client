import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { SLIDES, type Slide } from '@/src/features/onboarding/presentation/content/walkthrough-slides';

/** Présentation : page courante, « Suivant » jusqu'à la dernière, puis la connexion. */
export function useWalkthroughViewModel(pageWidth: number) {
  const router = useRouter();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const skip = useCallback(() => router.replace('/login'), [router]);

  const next = useCallback(() => {
    if (isLast) return skip();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  }, [index, isLast, skip]);

  const onScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) =>
      setIndex(Math.round(event.nativeEvent.contentOffset.x / pageWidth)),
    [pageWidth],
  );

  return { slides: SLIDES, listRef, index, isLast, skip, next, onScrollEnd };
}
