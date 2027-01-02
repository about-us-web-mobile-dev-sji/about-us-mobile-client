import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Pressable from '@/src/shared/ui/InteractivePressable';
import IconButton from '@/src/shared/ui/IconButton';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export default function BottomSheet({
  visible, title, onClose, children 
}: Props) {
  useThemedStyles(styles);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [modalMounted, setModalMounted] = useState(false);
  const modalMountedRef = useRef(false);
  const closingRef = useRef(false);
  const animationIdRef = useRef(0);
  const [translateY] = useState(() => new Animated.Value(height));
  const [backdropOpacity] = useState(() => new Animated.Value(0));

  const animateOpen = useCallback(() => {
    const animationId = ++animationIdRef.current;
    closingRef.current = false;
    modalMountedRef.current = true;
    setModalMounted(true);
    translateY.stopAnimation();
    backdropOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(({ finished }) => {
      if (!finished || animationId !== animationIdRef.current) return;
      closingRef.current = false;
    });
  }, [backdropOpacity, translateY]);

  const animateClose = useCallback(() => {
    if (closingRef.current || !modalMountedRef.current) return;
    closingRef.current = true;
    const animationId = ++animationIdRef.current;
    translateY.stopAnimation();
    backdropOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: height,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(({ finished }) => {
      if (!finished || animationId !== animationIdRef.current) return;
      modalMountedRef.current = false;
      closingRef.current = false;
      setModalMounted(false);
    });
  }, [backdropOpacity, height, translateY]);

  useEffect(() => {
    if (visible) {
      if (!modalMountedRef.current || closingRef.current) animateOpen();
    } else {
      animateClose();
    }
  }, [animateClose, animateOpen, visible]);

  useEffect(() => {
    if (!modalMountedRef.current) translateY.setValue(height);
  }, [height, translateY]);

  const requestClose = () => {
    if (!modalMountedRef.current || closingRef.current) return;
    animateClose();
    onClose();
  };

  const content = (
    <View style={styles.overlay}>
      <Animated.View
        pointerEvents="none"
        style={[styles.backdrop, { opacity: backdropOpacity }]}
      />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={requestClose}
        feedback={false}
        accessibilityLabel="Fermer"
      />

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + 8, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <IconButton
            onPress={requestClose}
            size={25}
            hitSlop={8}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
          >
            <Ionicons name="close" size={22} color={Colors.textPrimary} />
          </IconButton>
        </View>

        {children}
      </Animated.View>
    </View>
  );

  return (
    <Modal
      visible={modalMounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={requestClose}
    >
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    marginTop: 8,
    borderRadius: 2,
    backgroundColor: Colors.muted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeButton: { marginVertical: -4 },
});